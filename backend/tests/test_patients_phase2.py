"""
Phase 2 Patient Management module tests.

Covers:
- Paginated list shape {rows,total,page,pageSize,pages}
- Filters (status, gender), search (name/mrn/phone/email), sort/order
- CSV export: correct headers + Content-Type + tenant scope
- Detail GET returns aggregated shape (patient, consultations, invoices, appointments, documents, timeline)
- Auto-registration timeline event on POST /api/patients
- MRN generation is unique and MRN###### format
- Documents: POST (small base64 image), GET metadata list, GET single with dataUrl, DELETE + timeline entry
- Documents: too-large payload rejected with 413
- Timeline: POST note appears with kind="note"; GET returns list
- PUT patient status change creates status_change timeline entry
- DELETE /api/patients/[id] (deactivate) flips status to inactive
- Auth: unauthenticated requests return 401 (via NextAuth redirect / 401 body)
"""
import os
import re
import time
import uuid
import base64
import pytest
import requests

# Reuse login helper from primary suite
from backend_test import _login, DEMO, BASE_URL  # noqa: E402


# --------------------------- fixtures ---------------------------
@pytest.fixture(scope="module")
def admin():
    return _login(*DEMO["tenant_admin"])


@pytest.fixture(scope="module")
def doctor():
    return _login(*DEMO["doctor"])


@pytest.fixture(scope="module")
def other_tenant_admin():
    """Register a fresh user (new tenant) to test isolation."""
    email = f"TEST_ot_{uuid.uuid4().hex[:8]}@ex.com"
    r = requests.post(
        f"{BASE_URL}/api/auth/register",
        json={"name": "TEST Other Admin", "email": email, "password": "TestPass@123"},
        timeout=30,
    )
    assert r.status_code in (200, 201), r.text
    return _login(email, "TestPass@123")


@pytest.fixture(scope="module")
def created_patient(admin):
    payload = {
        "name": f"TEST Phase2 {uuid.uuid4().hex[:6]}",
        "gender": "female",
        "dob": "1992-05-10",
        "phone": "8888888888",
        "email": f"TEST_ph2_{uuid.uuid4().hex[:6]}@ex.com",
        "blood_group": "A+",
        "allergies": ["dust"],
        "address": "TEST addr 42",
        "city": "Bangalore",
        "state": "KA",
        "pincode": "560001",
        "emergency_contact_name": "TEST Kin",
        "emergency_contact_phone": "9000000000",
        "emergency_contact_relation": "Spouse",
        "insurance_provider": "TEST Insurer",
        "insurance_number": "POL12345",
        "notes": "Phase 2 test notes",
    }
    r = admin.post(f"{BASE_URL}/api/patients", json=payload, timeout=30)
    assert r.status_code in (200, 201), r.text
    return r.json()


# --------------------------- List / pagination ---------------------------
class TestPatientList:
    def test_paginated_shape(self, admin):
        r = admin.get(f"{BASE_URL}/api/patients?page=1&pageSize=5", timeout=30)
        assert r.status_code == 200
        d = r.json()
        assert isinstance(d, dict), f"expected dict, got {type(d)}"
        for k in ("rows", "total", "page", "pageSize", "pages"):
            assert k in d, f"missing key {k}"
        assert isinstance(d["rows"], list)
        assert d["page"] == 1
        assert d["pageSize"] == 5
        assert len(d["rows"]) <= 5
        # Seed set should have ~12 patients
        assert d["total"] >= 1

    def test_seeded_patients_present(self, admin):
        r = admin.get(f"{BASE_URL}/api/patients?pageSize=100", timeout=30)
        d = r.json()
        assert d["total"] >= 5, f"expected seeded patients (>=5), got {d['total']}"

    def test_search_by_name(self, admin, created_patient):
        q = created_patient["name"].split(" ")[0]
        r = admin.get(f"{BASE_URL}/api/patients?q={q}", timeout=30)
        assert r.status_code == 200
        rows = r.json()["rows"]
        assert any(p["id"] == created_patient["id"] for p in rows)

    def test_search_by_mrn(self, admin, created_patient):
        r = admin.get(f"{BASE_URL}/api/patients?q={created_patient['mrn']}", timeout=30)
        assert r.status_code == 200
        rows = r.json()["rows"]
        assert any(p["mrn"] == created_patient["mrn"] for p in rows)

    def test_filter_gender(self, admin):
        r = admin.get(f"{BASE_URL}/api/patients?gender=female&pageSize=100", timeout=30)
        assert r.status_code == 200
        for p in r.json()["rows"]:
            assert p["gender"] == "female"

    def test_filter_status_active(self, admin):
        r = admin.get(f"{BASE_URL}/api/patients?status=active&pageSize=100", timeout=30)
        assert r.status_code == 200
        for p in r.json()["rows"]:
            assert p["status"] == "active"

    def test_sort_by_name_asc(self, admin):
        r = admin.get(f"{BASE_URL}/api/patients?sort=name&order=asc&pageSize=50", timeout=30)
        assert r.status_code == 200
        names = [p["name"] for p in r.json()["rows"]]
        assert names == sorted(names, key=lambda s: s.lower())


# --------------------------- Auto-generated MRN + registered timeline ---------------------------
class TestPatientCreate:
    def test_mrn_format_and_uniqueness(self, admin):
        pats = []
        for _ in range(3):
            r = admin.post(
                f"{BASE_URL}/api/patients",
                json={"name": f"TEST MRN {uuid.uuid4().hex[:5]}", "gender": "male"},
                timeout=30,
            )
            assert r.status_code in (200, 201), r.text
            pats.append(r.json())
        for p in pats:
            assert re.match(r"^MRN\d{6}$", p["mrn"]), f"bad mrn {p['mrn']}"
        mrns = [p["mrn"] for p in pats]
        assert len(set(mrns)) == 3, f"MRN not unique: {mrns}"

    def test_registered_timeline_event_created(self, admin, created_patient):
        # Give backend a moment (async audit/timeline fire-and-forget)
        time.sleep(0.5)
        r = admin.get(f"{BASE_URL}/api/patients/{created_patient['id']}/timeline", timeout=30)
        assert r.status_code == 200
        events = r.json()
        assert isinstance(events, list)
        kinds = {e["kind"] for e in events}
        assert "registered" in kinds, f"expected 'registered' event; got {kinds}"

    def test_reject_missing_name(self, admin):
        r = admin.post(f"{BASE_URL}/api/patients", json={"gender": "male"}, timeout=30)
        assert r.status_code == 400


# --------------------------- Detail aggregated shape ---------------------------
class TestPatientDetail:
    def test_detail_shape(self, admin, created_patient):
        r = admin.get(f"{BASE_URL}/api/patients/{created_patient['id']}", timeout=30)
        assert r.status_code == 200
        d = r.json()
        # 8-tab data envelope
        for k in ("patient", "consultations", "invoices", "appointments", "documents", "timeline"):
            assert k in d, f"missing {k}"
        assert d["patient"]["id"] == created_patient["id"]
        assert d["patient"]["mrn"] == created_patient["mrn"]

    def test_detail_not_found(self, admin):
        r = admin.get(f"{BASE_URL}/api/patients/{uuid.uuid4()}", timeout=30)
        assert r.status_code == 404


# --------------------------- Update / Deactivate ---------------------------
class TestPatientUpdate:
    def test_put_updates_fields(self, admin, created_patient):
        pid = created_patient["id"]
        r = admin.put(
            f"{BASE_URL}/api/patients/{pid}",
            json={"name": "TEST Phase2 Updated", "notes": "updated note"},
            timeout=30,
        )
        assert r.status_code == 200, r.text
        # Verify persisted
        d = admin.get(f"{BASE_URL}/api/patients/{pid}", timeout=30).json()
        assert d["patient"]["name"] == "TEST Phase2 Updated"
        assert d["patient"]["notes"] == "updated note"

    def test_status_change_creates_timeline_event(self, admin):
        # Fresh patient for this
        c = admin.post(
            f"{BASE_URL}/api/patients",
            json={"name": f"TEST SC {uuid.uuid4().hex[:5]}", "gender": "male"},
            timeout=30,
        ).json()
        pid = c["id"]
        r = admin.put(f"{BASE_URL}/api/patients/{pid}", json={"status": "inactive"}, timeout=30)
        assert r.status_code == 200
        time.sleep(0.4)
        tl = admin.get(f"{BASE_URL}/api/patients/{pid}/timeline", timeout=30).json()
        kinds = {e["kind"] for e in tl}
        assert "status_change" in kinds, f"missing status_change; got {kinds}"

    def test_deactivate_flips_status(self, admin):
        c = admin.post(
            f"{BASE_URL}/api/patients",
            json={"name": f"TEST DEAC {uuid.uuid4().hex[:5]}", "gender": "male"},
            timeout=30,
        ).json()
        pid = c["id"]
        r = admin.delete(f"{BASE_URL}/api/patients/{pid}", timeout=30)
        assert r.status_code == 200
        d = admin.get(f"{BASE_URL}/api/patients/{pid}", timeout=30).json()
        assert d["patient"]["status"] == "inactive"


# --------------------------- Documents ---------------------------
class TestPatientDocuments:
    def _make_data_url(self, kb: int = 5) -> str:
        raw = os.urandom(kb * 1024)
        return "data:image/png;base64," + base64.b64encode(raw).decode()

    def test_upload_list_get_delete(self, admin, created_patient):
        pid = created_patient["id"]
        data_url = self._make_data_url(5)
        r = admin.post(
            f"{BASE_URL}/api/patients/{pid}/documents",
            json={
                "name": "TEST_doc.png",
                "category": "report",
                "mime_type": "image/png",
                "size": 5 * 1024,
                "data_url": data_url,
            },
            timeout=30,
        )
        assert r.status_code in (200, 201), r.text
        doc = r.json()
        assert doc.get("id")
        assert doc["name"] == "TEST_doc.png"
        assert doc["category"] == "report"
        # dataUrl must NOT leak on list/create meta response (only on GET single)
        assert "dataUrl" not in doc and "data_url" not in doc

        docId = doc["id"]

        # List
        r = admin.get(f"{BASE_URL}/api/patients/{pid}/documents", timeout=30)
        assert r.status_code == 200
        docs = r.json()
        assert any(d["id"] == docId for d in docs)

        # Single-doc GET has dataUrl for download
        r = admin.get(f"{BASE_URL}/api/patients/{pid}/documents/{docId}", timeout=30)
        assert r.status_code == 200
        one = r.json()
        assert one["dataUrl"].startswith("data:image/png;base64,")

        # Timeline entry created
        time.sleep(0.3)
        tl = admin.get(f"{BASE_URL}/api/patients/{pid}/timeline", timeout=30).json()
        assert any(e["kind"] == "document" for e in tl)

        # DELETE
        r = admin.delete(f"{BASE_URL}/api/patients/{pid}/documents/{docId}", timeout=30)
        assert r.status_code == 200
        # Verify gone
        r = admin.get(f"{BASE_URL}/api/patients/{pid}/documents/{docId}", timeout=30)
        assert r.status_code == 404

    def test_reject_too_large(self, admin, created_patient):
        # 7MB base64 data_url triggers 413 (limit ~6.5MB)
        big = "data:image/png;base64," + ("A" * 6_600_000)
        r = admin.post(
            f"{BASE_URL}/api/patients/{created_patient['id']}/documents",
            json={"name": "TEST_big.png", "category": "other", "data_url": big},
            timeout=60,
        )
        assert r.status_code == 413, f"expected 413, got {r.status_code}"


# --------------------------- Timeline ---------------------------
class TestPatientTimeline:
    def test_post_note_and_appears(self, admin, created_patient):
        pid = created_patient["id"]
        title = f"TEST note {uuid.uuid4().hex[:5]}"
        r = admin.post(
            f"{BASE_URL}/api/patients/{pid}/timeline",
            json={"title": title, "detail": "some detail"},
            timeout=30,
        )
        assert r.status_code == 200, r.text
        time.sleep(0.3)
        r = admin.get(f"{BASE_URL}/api/patients/{pid}/timeline", timeout=30)
        assert r.status_code == 200
        events = r.json()
        found = [e for e in events if e["title"] == title]
        assert found, f"note '{title}' not found in timeline"
        assert found[0]["kind"] == "note"
        assert found[0]["detail"] == "some detail"

    def test_reject_empty_title(self, admin, created_patient):
        r = admin.post(
            f"{BASE_URL}/api/patients/{created_patient['id']}/timeline",
            json={"title": ""},
            timeout=30,
        )
        assert r.status_code == 400


# --------------------------- CSV Export ---------------------------
class TestPatientExport:
    def test_csv_headers_and_content_type(self, admin):
        r = admin.get(f"{BASE_URL}/api/patients/export?format=csv", timeout=60)
        assert r.status_code == 200
        assert "text/csv" in r.headers.get("Content-Type", "")
        disp = r.headers.get("Content-Disposition", "")
        assert "attachment" in disp and "patients-" in disp and ".csv" in disp
        # First line: headers
        first_line = r.text.splitlines()[0]
        for h in ["MRN", "Name", "Gender", "Phone", "Email", "Blood Group", "Status"]:
            assert h in first_line, f"missing header {h}"

    def test_csv_row_count_matches_list(self, admin):
        list_r = admin.get(f"{BASE_URL}/api/patients?pageSize=100", timeout=30).json()
        total = list_r["total"]
        r = admin.get(f"{BASE_URL}/api/patients/export?format=csv", timeout=60)
        # rows in csv = lines - 1 (header)
        lines = [x for x in r.text.splitlines() if x.strip()]
        assert len(lines) - 1 == total, f"csv rows {len(lines)-1} vs total {total}"

    def test_json_fallback(self, admin):
        r = admin.get(f"{BASE_URL}/api/patients/export?format=json", timeout=30)
        assert r.status_code == 200
        assert isinstance(r.json(), list)


# --------------------------- Tenant isolation ---------------------------
class TestTenantIsolation:
    def test_other_tenant_cannot_read_detail(self, other_tenant_admin, created_patient):
        r = other_tenant_admin.get(f"{BASE_URL}/api/patients/{created_patient['id']}", timeout=30)
        # Should be 404 (scoped by tenant)
        assert r.status_code == 404, f"expected 404 for cross-tenant, got {r.status_code}"

    def test_other_tenant_docs_scoped(self, other_tenant_admin, created_patient):
        r = other_tenant_admin.get(
            f"{BASE_URL}/api/patients/{created_patient['id']}/documents", timeout=30
        )
        # Documents endpoint filters by tenant → returns empty list
        assert r.status_code == 200
        assert r.json() == []


# --------------------------- Auth ---------------------------
class TestPatientAuth:
    def test_list_unauthenticated(self):
        r = requests.get(f"{BASE_URL}/api/patients", timeout=30)
        # NextAuth requireAuth throws Response 401
        assert r.status_code in (401, 403), f"expected 401/403, got {r.status_code}"

    def test_create_unauthenticated(self):
        r = requests.post(
            f"{BASE_URL}/api/patients",
            json={"name": "hack", "gender": "male"},
            timeout=30,
        )
        assert r.status_code in (401, 403)
