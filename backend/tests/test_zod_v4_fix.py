"""
Zod v4 validation fix verification (iteration_3).

Verifies: invalid payloads now return 400 with a validation message (not 500),
and valid happy-path calls still work end-to-end.

Covers routes flagged in iteration_2:
- POST /api/patients (missing 'name')
- POST /api/appointments (invalid body)
- POST /api/auth/register (invalid email/short password)
- POST /api/consultations (missing fields)
- POST /api/invoices (missing patient_id/items)
- POST /api/departments (missing name) [also had .errors bug — fixed in this iteration]
- POST /api/services   (missing name/price) [also had .errors bug — fixed in this iteration]
"""
import os
import uuid
import pytest
import requests

BASE_URL = os.environ["REACT_APP_BACKEND_URL"].rstrip("/")

DEMO_ADMIN = ("hospital@hms.com", "Hospital@123")
DEMO_DOCTOR = ("doctor@hms.com", "Doctor@123")


def _login(email: str, password: str) -> requests.Session:
    s = requests.Session()
    csrf = s.get(f"{BASE_URL}/api/auth/csrf", timeout=30).json()["csrfToken"]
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
    assert r.status_code in (200, 302), r.text
    assert "error" not in r.headers.get("location", "").lower()
    return s


@pytest.fixture(scope="module", autouse=True)
def _seed():
    requests.post(f"{BASE_URL}/api/setup", timeout=60)


@pytest.fixture(scope="module")
def admin():
    return _login(*DEMO_ADMIN)


@pytest.fixture(scope="module")
def doctor():
    return _login(*DEMO_DOCTOR)


# --- helpers -----------------------------------------------------------------
def _assert_validation_400(resp):
    """A validation failure must be 400 (not 500) and carry a message."""
    assert resp.status_code == 400, (
        f"expected 400 validation error, got {resp.status_code}: {resp.text[:400]}"
    )
    body = resp.json()
    err = body.get("error") or body.get("message") or ""
    # message must be non-empty AND must not be the Zod-v4 crash string
    assert isinstance(err, str) and len(err) > 0, f"missing error message: {body}"
    assert "Cannot read properties of undefined" not in err, f"regression: {err}"


# --- Invalid payload -> 400 (bug fix) ----------------------------------------
class TestZodValidation400:
    def test_patients_missing_name(self, admin):
        r = admin.post(f"{BASE_URL}/api/patients", json={"gender": "male"}, timeout=30)
        _assert_validation_400(r)

    def test_appointments_invalid_body(self, admin):
        r = admin.post(f"{BASE_URL}/api/appointments", json={"foo": "bar"}, timeout=30)
        _assert_validation_400(r)

    def test_register_invalid_email(self):
        r = requests.post(
            f"{BASE_URL}/api/auth/register",
            json={"name": "X", "email": "notanemail", "password": "short"},
            timeout=30,
        )
        _assert_validation_400(r)

    def test_register_short_password(self):
        r = requests.post(
            f"{BASE_URL}/api/auth/register",
            json={"name": "X", "email": "ok@ex.com", "password": "abc"},
            timeout=30,
        )
        _assert_validation_400(r)

    def test_consultations_missing_fields(self, doctor):
        r = doctor.post(f"{BASE_URL}/api/consultations", json={"foo": "bar"}, timeout=30)
        _assert_validation_400(r)

    def test_invoices_missing_items(self, admin):
        r = admin.post(f"{BASE_URL}/api/invoices", json={"patient_id": "x"}, timeout=30)
        _assert_validation_400(r)

    def test_departments_missing_name(self, admin):
        r = admin.post(f"{BASE_URL}/api/departments", json={"code": "XY"}, timeout=30)
        _assert_validation_400(r)

    def test_services_missing_fields(self, admin):
        r = admin.post(f"{BASE_URL}/api/services", json={"category": "consultation"}, timeout=30)
        _assert_validation_400(r)


# --- Happy path still works (no regression) ----------------------------------
class TestHappyPathNoRegression:
    def test_patients_create_valid(self, admin):
        payload = {
            "name": f"TEST Zod {uuid.uuid4().hex[:6]}",
            "gender": "female",
            "dob": "1992-05-05",
            "phone": "8888888888",
        }
        r = admin.post(f"{BASE_URL}/api/patients", json=payload, timeout=30)
        assert r.status_code in (200, 201), r.text
        d = r.json()
        assert d.get("id") and d.get("mrn", "").startswith("MRN")
        assert d.get("name") == payload["name"]

    def test_register_valid(self):
        email = f"TEST_zod_{uuid.uuid4().hex[:8]}@example.com"
        r = requests.post(
            f"{BASE_URL}/api/auth/register",
            json={"name": "TEST Zod", "email": email, "password": "GoodPass@123"},
            timeout=30,
        )
        assert r.status_code in (200, 201), r.text
        d = r.json()
        assert d.get("email") == email.lower()
        assert d.get("id")

    def test_appointments_create_valid(self, admin):
        patients = admin.get(f"{BASE_URL}/api/patients", timeout=30).json()
        doctors = admin.get(f"{BASE_URL}/api/users?role=doctor", timeout=30).json()
        assert patients and doctors
        payload = {
            "patient_id": patients[0]["id"],
            "doctor_id": doctors[0]["id"],
            "scheduled_at": "2026-07-01T09:30:00.000Z",
            "reason": "TEST zod happy",
            "mode": "in_person",
        }
        r = admin.post(f"{BASE_URL}/api/appointments", json=payload, timeout=30)
        assert r.status_code in (200, 201), r.text
        assert r.json().get("id")

    def test_departments_create_valid(self, admin):
        r = admin.post(
            f"{BASE_URL}/api/departments",
            json={"name": f"TEST Dept Zod {uuid.uuid4().hex[:4]}", "code": f"TZ{uuid.uuid4().hex[:3].upper()}"},
            timeout=30,
        )
        assert r.status_code in (200, 201), r.text

    def test_services_create_valid(self, admin):
        r = admin.post(
            f"{BASE_URL}/api/services",
            json={"name": f"TEST Svc Zod {uuid.uuid4().hex[:4]}", "category": "consultation", "price": 250},
            timeout=30,
        )
        assert r.status_code in (200, 201), r.text
