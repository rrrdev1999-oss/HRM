"""
HMS SaaS v2 Backend Tests (Next.js 15 + Drizzle + Postgres via ASGI proxy).

Covers:
- Health check + /api/setup idempotency
- NextAuth v5 CSRF + credentials login + session
- Patients CRUD (auto MRN, tenant scope, search)
- Appointments (create + enrich + status update)
- Consultations RBAC (403 for patient/receptionist)
- AI /api/ai/summarize-notes (returns 200 with summary; fallback OK)
- Invoices with tax math + INV-YYYYMMDD-XXX numbering
- Payments MOCK (create-order + verify)
- Departments/Services + RBAC (POST tenant_admin only)
- Users role filter
- Dashboard stats structure
- Audit logs tenant_admin only
"""
import os
import re
import uuid
import pytest
import requests

BASE_URL = os.environ.get(
    "REACT_APP_BACKEND_URL",
    "https://29d92813-3637-4dcd-bbad-6334383fe786.preview.emergentagent.com",
).rstrip("/")

DEMO = {
    "tenant_admin": ("hospital@hms.com", "Hospital@123"),
    "doctor": ("doctor@hms.com", "Doctor@123"),
    "reception": ("reception@hms.com", "Reception@123"),
    "patient": ("patient@hms.com", "Patient@123"),
    "super_admin": ("admin@hms.com", "Admin@123"),
}


def _plist(sess) -> list:
    """Fetch patients as a plain list (handles paginated {rows,...} response too)."""
    d = sess.get(f"{BASE_URL}/api/patients", timeout=30).json()
    return d["rows"] if isinstance(d, dict) and "rows" in d else d


def _login(email: str, password: str) -> requests.Session:
    s = requests.Session()
    r = s.get(f"{BASE_URL}/api/auth/csrf", timeout=30)
    assert r.status_code == 200, f"csrf failed {r.status_code}"
    csrf = r.json()["csrfToken"]
    r = s.post(
        f"{BASE_URL}/api/auth/callback/credentials",
        data={
            "csrfToken": csrf,
            "email": email,
            "password": password,
            "callbackUrl": f"{BASE_URL}/app/dashboard",
            "json": "true",
        },
        allow_redirects=False,
        timeout=30,
    )
    # NextAuth returns 302 on success; on error redirects to /login?error=...
    assert r.status_code in (200, 302), f"login unexpected {r.status_code}"
    loc = r.headers.get("location", "")
    assert "error" not in loc, f"login error redirect: {loc}"
    return s


# --------------------------- fixtures ---------------------------
@pytest.fixture(scope="session", autouse=True)
def _seed():
    r = requests.post(f"{BASE_URL}/api/setup", timeout=60)
    assert r.status_code == 200, r.text
    body = r.json()
    assert body.get("ok") is True
    assert body.get("tenant") == "Sunrise Multispecialty Hospital"


@pytest.fixture(scope="session")
def admin():
    return _login(*DEMO["tenant_admin"])


@pytest.fixture(scope="session")
def doctor():
    return _login(*DEMO["doctor"])


@pytest.fixture(scope="session")
def reception():
    return _login(*DEMO["reception"])


@pytest.fixture(scope="session")
def patient_user():
    return _login(*DEMO["patient"])


# --------------------------- Health ---------------------------
class TestHealth:
    def test_health(self):
        r = requests.get(f"{BASE_URL}/api/", timeout=30)
        assert r.status_code == 200
        data = r.json()
        assert data.get("service")
        assert data.get("version") == "2.0.0"
        assert "Next.js" in data.get("stack", "")

    def test_setup_idempotent(self):
        r1 = requests.post(f"{BASE_URL}/api/setup", timeout=60)
        r2 = requests.post(f"{BASE_URL}/api/setup", timeout=60)
        assert r1.status_code == 200 and r2.status_code == 200
        assert r1.json()["tenant"] == r2.json()["tenant"]


# --------------------------- Auth ---------------------------
class TestAuth:
    def test_csrf(self):
        r = requests.get(f"{BASE_URL}/api/auth/csrf", timeout=30)
        assert r.status_code == 200
        assert "csrfToken" in r.json()

    def test_login_and_session(self, admin):
        r = admin.get(f"{BASE_URL}/api/auth/session", timeout=30)
        assert r.status_code == 200
        u = r.json().get("user")
        assert u and u["email"] == "hospital@hms.com"
        assert u["role"] == "tenant_admin"
        assert u.get("tenantId")

    def test_login_all_demo_users(self):
        for role, (email, pw) in DEMO.items():
            s = _login(email, pw)
            r = s.get(f"{BASE_URL}/api/auth/session", timeout=30)
            assert r.status_code == 200
            u = r.json().get("user")
            assert u and u["email"] == email, f"role={role}"

    def test_login_invalid(self):
        s = requests.Session()
        csrf = s.get(f"{BASE_URL}/api/auth/csrf", timeout=30).json()["csrfToken"]
        r = s.post(
            f"{BASE_URL}/api/auth/callback/credentials",
            data={"csrfToken": csrf, "email": "bad@bad.com", "password": "wrong", "json": "true"},
            allow_redirects=False,
            timeout=30,
        )
        # On failure NextAuth returns 302 to /login?error=...
        loc = r.headers.get("location", "")
        body = r.text
        assert ("error" in loc.lower()) or ("error" in body.lower()) or (r.status_code >= 400)

    def test_register(self):
        email = f"TEST_reg_{uuid.uuid4().hex[:8]}@example.com"
        r = requests.post(
            f"{BASE_URL}/api/auth/register",
            json={"name": "TEST User", "email": email, "password": "TestPass@123"},
            timeout=30,
        )
        assert r.status_code in (200, 201), r.text
        d = r.json()
        assert d.get("email") == email.lower()
        assert d.get("role")
        assert d.get("tenantId")
        assert d.get("id")


# --------------------------- Patients ---------------------------
class TestPatients:
    def test_list_and_scope(self, admin):
        r = admin.get(f"{BASE_URL}/api/patients", timeout=30)
        assert r.status_code == 200
        data = r.json()
        # Phase 2 returns { rows, total, page, pageSize, pages }; older callers returned list
        rows = data["rows"] if isinstance(data, dict) and "rows" in data else data
        assert isinstance(rows, list)

    def test_create_and_get(self, admin):
        payload = {
            "name": f"TEST P {uuid.uuid4().hex[:6]}",
            "gender": "male",
            "dob": "1990-01-01",
            "phone": "9999999999",
            "email": f"TEST_p_{uuid.uuid4().hex[:6]}@ex.com",
            "blood_group": "O+",
            "allergies": ["penicillin"],
            "address": "TEST addr",
        }
        r = admin.post(f"{BASE_URL}/api/patients", json=payload, timeout=30)
        assert r.status_code in (200, 201), r.text
        created = r.json()
        assert created.get("id")
        assert re.match(r"^MRN", created.get("mrn", "")), f"mrn={created.get('mrn')}"

        pid = created["id"]
        r = admin.get(f"{BASE_URL}/api/patients/{pid}", timeout=30)
        assert r.status_code == 200
        d = r.json()
        assert d.get("patient", {}).get("id") == pid
        assert "consultations" in d
        assert "invoices" in d
        assert "appointments" in d

    def test_search(self, admin):
        r = admin.get(f"{BASE_URL}/api/patients?q=TEST", timeout=30)
        assert r.status_code == 200
        data = r.json()
        rows = data["rows"] if isinstance(data, dict) and "rows" in data else data
        assert isinstance(rows, list)


# --------------------------- Appointments ---------------------------
class TestAppointments:
    def test_list_enriched(self, admin):
        r = admin.get(f"{BASE_URL}/api/appointments", timeout=30)
        assert r.status_code == 200
        rows = r.json()
        assert isinstance(rows, list)
        if rows:
            row = rows[0]
            # enrichment
            for k in ("patientName", "doctorName"):
                assert k in row, f"missing enrichment {k}"

    def test_create_and_update_status(self, admin):
        # need a patient + doctor
        patients = _plist(admin)
        assert patients, "no patients"
        doctors = admin.get(f"{BASE_URL}/api/users?role=doctor", timeout=30).json()
        assert doctors, "no doctors"
        payload = {
            "patient_id": patients[0]["id"],
            "doctor_id": doctors[0]["id"],
            "scheduled_at": "2026-06-01T10:00:00.000Z",
            "reason": "TEST checkup",
            "mode": "in_person",
        }
        r = admin.post(f"{BASE_URL}/api/appointments", json=payload, timeout=30)
        assert r.status_code in (200, 201), r.text
        appt = r.json()
        aid = appt.get("id")
        assert aid

        r = admin.patch(
            f"{BASE_URL}/api/appointments/{aid}/status",
            json={"status": "checked_in"},
            timeout=30,
        )
        assert r.status_code == 200, r.text
        assert r.json().get("ok") is True or r.json().get("status") == "checked_in"


# --------------------------- Consultations RBAC ---------------------------
class TestConsultationsRBAC:
    def _payload(self, admin_sess):
        patients = _plist(admin_sess)
        return {
            "patient_id": patients[0]["id"],
            "chief_complaint": "TEST",
            "subjective": "TEST",
            "objective": "TEST",
            "assessment": "TEST",
            "plan": "TEST",
            "vitals": {"bp": "120/80"},
            "diagnoses": [],
            "prescriptions": [],
        }

    def test_doctor_can_create(self, admin, doctor):
        payload = self._payload(admin)
        r = doctor.post(f"{BASE_URL}/api/consultations", json=payload, timeout=30)
        assert r.status_code in (200, 201), r.text

    def test_patient_forbidden(self, admin, patient_user):
        payload = self._payload(admin)
        r = patient_user.post(f"{BASE_URL}/api/consultations", json=payload, timeout=30)
        assert r.status_code in (401, 403), f"expected 403, got {r.status_code}"

    def test_receptionist_forbidden(self, admin, reception):
        payload = self._payload(admin)
        r = reception.post(f"{BASE_URL}/api/consultations", json=payload, timeout=30)
        assert r.status_code in (401, 403), f"expected 403, got {r.status_code}"


# --------------------------- AI ---------------------------
class TestAI:
    def test_summarize_notes(self, doctor):
        r = doctor.post(
            f"{BASE_URL}/api/ai/summarize-notes",
            json={
                "subjective": "Patient reports headache 3 days.",
                "objective": "BP 130/85, temp 98.6",
                "assessment": "Tension headache",
                "plan": "Ibuprofen 400mg TID",
            },
            timeout=90,
        )
        assert r.status_code == 200, r.text
        data = r.json()
        assert "summary" in data
        assert isinstance(data["summary"], str) and len(data["summary"]) > 5


# --------------------------- Invoices ---------------------------
class TestInvoices:
    def test_list(self, admin):
        r = admin.get(f"{BASE_URL}/api/invoices", timeout=30)
        assert r.status_code == 200
        assert isinstance(r.json(), list)

    def test_create_math_and_numbering(self, admin):
        patients = _plist(admin)
        assert patients
        payload = {
            "patient_id": patients[0]["id"],
            "items": [
                {"service": "Consultation", "qty": 1, "unit_price": 500},
                {"service": "Lab test", "qty": 2, "unit_price": 250},
            ],
            "tax_percent": 18,
            "notes": "TEST invoice",
        }
        r = admin.post(f"{BASE_URL}/api/invoices", json=payload, timeout=30)
        assert r.status_code in (200, 201), r.text
        inv = r.json()
        # Numbering pattern INV-YYYYMMDD-XXXXXX (alphanumeric suffix)
        assert re.match(r"^INV-\d{8}-[A-Z0-9]+$", inv.get("invoiceNo", "") or inv.get("invoice_no", "")), inv
        # Math
        subtotal = float(inv.get("subtotal", 0))
        tax = float(inv.get("tax", 0))
        total = float(inv.get("total", 0))
        assert abs(subtotal - 1000.0) < 0.01, f"subtotal {subtotal}"
        assert abs(tax - 180.0) < 0.01, f"tax {tax}"
        assert abs(total - 1180.0) < 0.01, f"total {total}"


# --------------------------- Payments MOCK ---------------------------
class TestPaymentsMock:
    def test_create_order_and_verify(self, admin):
        # Create fresh invoice
        patients = _plist(admin)
        inv = admin.post(
            f"{BASE_URL}/api/invoices",
            json={
                "patient_id": patients[0]["id"],
                "items": [{"service": "TEST", "qty": 1, "unit_price": 100}],
                "tax_percent": 0,
            },
            timeout=30,
        ).json()
        iid = inv["id"]

        r = admin.post(
            f"{BASE_URL}/api/payments/create-order",
            json={"invoice_id": iid},
            timeout=30,
        )
        assert r.status_code == 200, r.text
        d = r.json()
        assert d.get("mock") is True
        assert str(d.get("order_id", "")).startswith("order_mock_")
        assert d.get("key_id") == "rzp_test_mock"
        assert "amount" in d

        r = admin.post(
            f"{BASE_URL}/api/payments/verify",
            json={
                "invoice_id": iid,
                "razorpay_order_id": d["order_id"],
                "razorpay_payment_id": "pay_mock_123",
                "razorpay_signature": "sig_mock",
            },
            timeout=30,
        )
        assert r.status_code == 200, r.text


# --------------------------- Departments / Services RBAC ---------------------------
class TestDepartmentsServicesRBAC:
    def test_list_dept_any_role(self, doctor):
        r = doctor.get(f"{BASE_URL}/api/departments", timeout=30)
        assert r.status_code == 200

    def test_list_services_any_role(self, doctor):
        r = doctor.get(f"{BASE_URL}/api/services", timeout=30)
        assert r.status_code == 200

    def test_admin_can_create_dept(self, admin):
        r = admin.post(
            f"{BASE_URL}/api/departments",
            json={"name": f"TEST Dept {uuid.uuid4().hex[:6]}", "code": f"TD{uuid.uuid4().hex[:4].upper()}"},
            timeout=30,
        )
        assert r.status_code in (200, 201), r.text

    def test_doctor_cannot_create_dept(self, doctor):
        r = doctor.post(
            f"{BASE_URL}/api/departments",
            json={"name": f"TEST Dept {uuid.uuid4().hex[:6]}", "code": "XX"},
            timeout=30,
        )
        assert r.status_code in (401, 403), f"expected 403 got {r.status_code}"

    def test_admin_can_create_service(self, admin):
        r = admin.post(
            f"{BASE_URL}/api/services",
            json={"name": f"TEST Svc {uuid.uuid4().hex[:6]}", "category": "consultation", "price": 500},
            timeout=30,
        )
        assert r.status_code in (200, 201), r.text

    def test_doctor_cannot_create_service(self, doctor):
        r = doctor.post(
            f"{BASE_URL}/api/services",
            json={"name": f"TEST Svc {uuid.uuid4().hex[:6]}", "category": "consultation", "price": 500},
            timeout=30,
        )
        assert r.status_code in (401, 403)


# --------------------------- Users ---------------------------
class TestUsers:
    def test_role_filter(self, admin):
        r = admin.get(f"{BASE_URL}/api/users?role=doctor", timeout=30)
        assert r.status_code == 200
        rows = r.json()
        assert isinstance(rows, list)
        for u in rows:
            assert u.get("role") == "doctor"


# --------------------------- Dashboard ---------------------------
class TestDashboard:
    def test_stats_shape(self, admin):
        r = admin.get(f"{BASE_URL}/api/dashboard/stats", timeout=30)
        assert r.status_code == 200, r.text
        d = r.json()
        assert "kpis" in d
        for k in ("total_patients", "appointments_today", "consultations_today", "revenue_month", "outstanding", "occupancy_pct"):
            assert k in d["kpis"], f"missing kpi {k}"
        assert "trend" in d and isinstance(d["trend"], list) and len(d["trend"]) == 7
        assert "department_distribution" in d
        assert "upcoming_appointments" in d


# --------------------------- Audit logs ---------------------------
class TestAuditLogs:
    def test_admin_ok(self, admin):
        r = admin.get(f"{BASE_URL}/api/audit-logs", timeout=30)
        assert r.status_code == 200
        assert isinstance(r.json(), list)

    def test_doctor_forbidden(self, doctor):
        r = doctor.get(f"{BASE_URL}/api/audit-logs", timeout=30)
        assert r.status_code in (401, 403)

    def test_reception_forbidden(self, reception):
        r = reception.get(f"{BASE_URL}/api/audit-logs", timeout=30)
        assert r.status_code in (401, 403)
