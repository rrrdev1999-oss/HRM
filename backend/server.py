"""HMS SaaS - Hospital Management System Backend"""
from dotenv import load_dotenv
from pathlib import Path

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

import os
import logging
import uuid
import bcrypt
import jwt
import secrets
import hmac
import hashlib
import asyncio
from datetime import datetime, timezone, timedelta, date
from typing import List, Optional, Any, Dict

from fastapi import FastAPI, APIRouter, HTTPException, Request, Response, Depends, Query
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, Field, EmailStr, ConfigDict

import razorpay
from emergentintegrations.llm.chat import LlmChat, UserMessage

# ---------- Configuration ----------
JWT_ALGORITHM = "HS256"
ACCESS_TOKEN_MIN = 60 * 12  # 12 hours
REFRESH_TOKEN_DAYS = 7

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Razorpay client (lazy)
_razorpay_client = None
def get_razorpay():
    global _razorpay_client
    if _razorpay_client is None:
        _razorpay_client = razorpay.Client(auth=(
            os.environ.get("RAZORPAY_KEY_ID", ""),
            os.environ.get("RAZORPAY_KEY_SECRET", "")
        ))
    return _razorpay_client

app = FastAPI(title="HMS SaaS API", version="1.0.0")
api_router = APIRouter(prefix="/api")

# ---------- Password / JWT ----------
def hash_password(pw: str) -> str:
    return bcrypt.hashpw(pw.encode(), bcrypt.gensalt()).decode()

def verify_password(pw: str, hashed: str) -> bool:
    try:
        return bcrypt.checkpw(pw.encode(), hashed.encode())
    except Exception:
        return False

def create_access_token(user_id: str, email: str, role: str, tenant_id: Optional[str]) -> str:
    payload = {
        "sub": user_id, "email": email, "role": role, "tenant_id": tenant_id,
        "exp": datetime.now(timezone.utc) + timedelta(minutes=ACCESS_TOKEN_MIN),
        "type": "access",
    }
    return jwt.encode(payload, os.environ["JWT_SECRET"], algorithm=JWT_ALGORITHM)

def create_refresh_token(user_id: str) -> str:
    payload = {
        "sub": user_id,
        "exp": datetime.now(timezone.utc) + timedelta(days=REFRESH_TOKEN_DAYS),
        "type": "refresh",
    }
    return jwt.encode(payload, os.environ["JWT_SECRET"], algorithm=JWT_ALGORITHM)

def set_auth_cookies(response: Response, access: str, refresh: str):
    response.set_cookie("access_token", access, httponly=True, secure=True,
                        samesite="none", max_age=ACCESS_TOKEN_MIN * 60, path="/")
    response.set_cookie("refresh_token", refresh, httponly=True, secure=True,
                        samesite="none", max_age=REFRESH_TOKEN_DAYS * 86400, path="/")

def clear_auth_cookies(response: Response):
    response.delete_cookie("access_token", path="/")
    response.delete_cookie("refresh_token", path="/")

async def get_current_user(request: Request) -> Dict[str, Any]:
    token = request.cookies.get("access_token")
    if not token:
        auth_header = request.headers.get("Authorization", "")
        if auth_header.startswith("Bearer "):
            token = auth_header[7:]
    if not token:
        raise HTTPException(status_code=401, detail="Not authenticated")
    try:
        payload = jwt.decode(token, os.environ["JWT_SECRET"], algorithms=[JWT_ALGORITHM])
        if payload.get("type") != "access":
            raise HTTPException(status_code=401, detail="Invalid token type")
        user = await db.users.find_one({"id": payload["sub"]})
        if not user:
            raise HTTPException(status_code=401, detail="User not found")
        user.pop("_id", None)
        user.pop("password_hash", None)
        return user
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")

def require_roles(*roles):
    async def _dep(user: dict = Depends(get_current_user)):
        if user.get("role") not in roles and user.get("role") != "super_admin":
            raise HTTPException(status_code=403, detail="Forbidden")
        return user
    return _dep

# ---------- Utility ----------
def now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()

def new_id() -> str:
    return str(uuid.uuid4())

def strip_id(doc: dict) -> dict:
    if doc is None:
        return None
    doc.pop("_id", None)
    doc.pop("password_hash", None)
    return doc

async def next_mrn(tenant_id: str) -> str:
    counter = await db.counters.find_one_and_update(
        {"_id": f"mrn:{tenant_id}"},
        {"$inc": {"seq": 1}},
        upsert=True, return_document=True
    )
    seq = counter.get("seq", 1) if counter else 1
    return f"MRN{seq:06d}"

async def audit(user: dict, action: str, resource: str, resource_id: str = "", meta: dict = None):
    await db.audit_logs.insert_one({
        "id": new_id(),
        "tenant_id": user.get("tenant_id"),
        "user_id": user.get("id"),
        "user_email": user.get("email"),
        "action": action,
        "resource": resource,
        "resource_id": resource_id,
        "meta": meta or {},
        "at": now_iso(),
    })

# ---------- Models ----------
class LoginIn(BaseModel):
    email: EmailStr
    password: str

class RegisterIn(BaseModel):
    email: EmailStr
    password: str
    name: str
    role: str = "patient"
    tenant_id: Optional[str] = None
    phone: Optional[str] = None

class TenantIn(BaseModel):
    name: str
    subdomain: str
    plan: str = "starter"
    country: str = "IN"
    currency: str = "INR"
    timezone: str = "Asia/Kolkata"

class PatientIn(BaseModel):
    name: str
    gender: str
    dob: Optional[str] = None
    phone: Optional[str] = None
    email: Optional[str] = None
    address: Optional[str] = None
    blood_group: Optional[str] = None
    allergies: List[str] = []
    emergency_contact: Optional[str] = None
    insurance: Optional[str] = None

class AppointmentIn(BaseModel):
    patient_id: str
    doctor_id: str
    department_id: Optional[str] = None
    scheduled_at: str  # ISO datetime
    reason: Optional[str] = None
    mode: str = "in_person"  # in_person | telemedicine

class ConsultationIn(BaseModel):
    patient_id: str
    appointment_id: Optional[str] = None
    chief_complaint: str = ""
    subjective: str = ""
    objective: str = ""
    assessment: str = ""
    plan: str = ""
    vitals: Dict[str, Any] = {}
    diagnoses: List[Dict[str, str]] = []  # [{code:'J00', label:'Common cold'}]
    prescriptions: List[Dict[str, Any]] = []  # [{drug, dose, freq, duration}]
    ai_summary: Optional[str] = None

class InvoiceIn(BaseModel):
    patient_id: str
    items: List[Dict[str, Any]]  # [{service, qty, unit_price}]
    tax_percent: float = 18.0
    discount: float = 0.0
    notes: Optional[str] = None

class DepartmentIn(BaseModel):
    name: str
    code: str
    description: Optional[str] = None

class ServiceIn(BaseModel):
    name: str
    department: Optional[str] = None
    price: float
    category: str = "consultation"

# ==================== AUTH ====================
@api_router.post("/auth/register")
async def register(payload: RegisterIn, response: Response):
    email = payload.email.lower().strip()
    if await db.users.find_one({"email": email}):
        raise HTTPException(status_code=400, detail="Email already registered")

    tenant_id = payload.tenant_id
    if payload.role in ("tenant_admin", "doctor", "nurse", "receptionist", "lab_tech",
                        "pharmacist", "billing", "patient") and not tenant_id:
        # attach to default demo tenant
        demo = await db.tenants.find_one({"subdomain": "demo"})
        tenant_id = demo["id"] if demo else None

    user_id = new_id()
    doc = {
        "id": user_id, "email": email, "name": payload.name,
        "role": payload.role, "tenant_id": tenant_id,
        "phone": payload.phone,
        "password_hash": hash_password(payload.password),
        "active": True, "created_at": now_iso(),
    }
    await db.users.insert_one(doc)

    # If registered as patient, auto-create patient record
    if payload.role == "patient" and tenant_id:
        mrn = await next_mrn(tenant_id)
        await db.patients.insert_one({
            "id": new_id(), "tenant_id": tenant_id, "mrn": mrn,
            "user_id": user_id, "name": payload.name, "gender": "other",
            "phone": payload.phone, "email": email, "allergies": [],
            "created_at": now_iso(),
        })

    access = create_access_token(user_id, email, payload.role, tenant_id)
    refresh = create_refresh_token(user_id)
    set_auth_cookies(response, access, refresh)
    return {"id": user_id, "email": email, "name": payload.name, "role": payload.role, "tenant_id": tenant_id}

@api_router.post("/auth/login")
async def login(payload: LoginIn, response: Response, request: Request):
    email = payload.email.lower().strip()
    ident = f"{request.client.host}:{email}"

    # brute-force lockout
    la = await db.login_attempts.find_one({"identifier": ident})
    if la and la.get("count", 0) >= 5:
        locked_until = la.get("locked_until")
        if locked_until and datetime.fromisoformat(locked_until) > datetime.now(timezone.utc):
            raise HTTPException(status_code=429, detail="Too many attempts. Try again in 15 minutes.")

    user = await db.users.find_one({"email": email})
    if not user or not verify_password(payload.password, user["password_hash"]):
        await db.login_attempts.update_one(
            {"identifier": ident},
            {"$inc": {"count": 1},
             "$set": {"locked_until": (datetime.now(timezone.utc) + timedelta(minutes=15)).isoformat()}},
            upsert=True,
        )
        raise HTTPException(status_code=401, detail="Invalid email or password")

    await db.login_attempts.delete_one({"identifier": ident})
    access = create_access_token(user["id"], user["email"], user["role"], user.get("tenant_id"))
    refresh = create_refresh_token(user["id"])
    set_auth_cookies(response, access, refresh)
    return {"id": user["id"], "email": user["email"], "name": user["name"],
            "role": user["role"], "tenant_id": user.get("tenant_id")}

@api_router.post("/auth/logout")
async def logout(response: Response, user: dict = Depends(get_current_user)):
    clear_auth_cookies(response)
    return {"ok": True}

@api_router.get("/auth/me")
async def me(user: dict = Depends(get_current_user)):
    return {"id": user["id"], "email": user["email"], "name": user["name"],
            "role": user["role"], "tenant_id": user.get("tenant_id"),
            "phone": user.get("phone")}

@api_router.post("/auth/refresh")
async def refresh_token(request: Request, response: Response):
    token = request.cookies.get("refresh_token")
    if not token:
        raise HTTPException(status_code=401, detail="No refresh token")
    try:
        payload = jwt.decode(token, os.environ["JWT_SECRET"], algorithms=[JWT_ALGORITHM])
        if payload.get("type") != "refresh":
            raise HTTPException(status_code=401, detail="Invalid token")
        user = await db.users.find_one({"id": payload["sub"]})
        if not user:
            raise HTTPException(status_code=401, detail="User not found")
        access = create_access_token(user["id"], user["email"], user["role"], user.get("tenant_id"))
        response.set_cookie("access_token", access, httponly=True, secure=True,
                            samesite="none", max_age=ACCESS_TOKEN_MIN * 60, path="/")
        return {"ok": True}
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid refresh token")

# ==================== TENANTS ====================
@api_router.get("/tenants")
async def list_tenants(user: dict = Depends(get_current_user)):
    if user["role"] != "super_admin":
        t = await db.tenants.find_one({"id": user.get("tenant_id")})
        return [strip_id(t)] if t else []
    tenants = await db.tenants.find({}).to_list(500)
    return [strip_id(t) for t in tenants]

@api_router.post("/tenants")
async def create_tenant(payload: TenantIn, user: dict = Depends(require_roles("super_admin"))):
    if await db.tenants.find_one({"subdomain": payload.subdomain}):
        raise HTTPException(status_code=400, detail="Subdomain taken")
    doc = {"id": new_id(), **payload.model_dump(),
           "active": True, "created_at": now_iso(),
           "primary_color": "#059669"}
    await db.tenants.insert_one(doc)
    await audit(user, "tenant.create", "tenant", doc["id"])
    return strip_id(doc)

# ==================== PATIENTS ====================
@api_router.get("/patients")
async def list_patients(q: str = "", limit: int = 50, user: dict = Depends(get_current_user)):
    filt = {"tenant_id": user["tenant_id"]}
    if q:
        filt["$or"] = [
            {"name": {"$regex": q, "$options": "i"}},
            {"mrn": {"$regex": q, "$options": "i"}},
            {"phone": {"$regex": q, "$options": "i"}},
            {"email": {"$regex": q, "$options": "i"}},
        ]
    items = await db.patients.find(filt).sort("created_at", -1).to_list(limit)
    return [strip_id(x) for x in items]

@api_router.post("/patients")
async def create_patient(payload: PatientIn, user: dict = Depends(get_current_user)):
    mrn = await next_mrn(user["tenant_id"])
    doc = {"id": new_id(), "tenant_id": user["tenant_id"], "mrn": mrn,
           **payload.model_dump(), "created_by": user["id"], "created_at": now_iso()}
    await db.patients.insert_one(doc)
    await audit(user, "patient.create", "patient", doc["id"])
    return strip_id(doc)

@api_router.get("/patients/{pid}")
async def get_patient(pid: str, user: dict = Depends(get_current_user)):
    p = await db.patients.find_one({"id": pid, "tenant_id": user["tenant_id"]})
    if not p:
        raise HTTPException(status_code=404, detail="Not found")
    # attach recent consultations & invoices
    consults = await db.consultations.find({"patient_id": pid}).sort("created_at", -1).to_list(20)
    invoices = await db.invoices.find({"patient_id": pid}).sort("created_at", -1).to_list(20)
    appts = await db.appointments.find({"patient_id": pid}).sort("scheduled_at", -1).to_list(20)
    return {"patient": strip_id(p),
            "consultations": [strip_id(c) for c in consults],
            "invoices": [strip_id(i) for i in invoices],
            "appointments": [strip_id(a) for a in appts]}

@api_router.put("/patients/{pid}")
async def update_patient(pid: str, payload: PatientIn, user: dict = Depends(get_current_user)):
    await db.patients.update_one({"id": pid, "tenant_id": user["tenant_id"]},
                                 {"$set": {**payload.model_dump(), "updated_at": now_iso()}})
    await audit(user, "patient.update", "patient", pid)
    p = await db.patients.find_one({"id": pid, "tenant_id": user["tenant_id"]})
    return strip_id(p)

# ==================== APPOINTMENTS ====================
@api_router.get("/appointments")
async def list_appointments(date_from: Optional[str] = None, date_to: Optional[str] = None,
                            doctor_id: Optional[str] = None, patient_id: Optional[str] = None,
                            user: dict = Depends(get_current_user)):
    filt = {"tenant_id": user["tenant_id"]}
    if doctor_id:
        filt["doctor_id"] = doctor_id
    if patient_id:
        filt["patient_id"] = patient_id
    if date_from or date_to:
        rng = {}
        if date_from:
            rng["$gte"] = date_from
        if date_to:
            rng["$lte"] = date_to
        filt["scheduled_at"] = rng
    items = await db.appointments.find(filt).sort("scheduled_at", 1).to_list(500)
    # enrich with patient & doctor names
    for it in items:
        p = await db.patients.find_one({"id": it.get("patient_id")}, {"name": 1, "mrn": 1})
        d = await db.users.find_one({"id": it.get("doctor_id")}, {"name": 1})
        it["patient_name"] = p.get("name") if p else "—"
        it["patient_mrn"] = p.get("mrn") if p else ""
        it["doctor_name"] = d.get("name") if d else "—"
    return [strip_id(x) for x in items]

@api_router.post("/appointments")
async def create_appointment(payload: AppointmentIn, user: dict = Depends(get_current_user)):
    doc = {"id": new_id(), "tenant_id": user["tenant_id"],
           **payload.model_dump(), "status": "scheduled",
           "created_by": user["id"], "created_at": now_iso(),
           "token": (await db.appointments.count_documents({"tenant_id": user["tenant_id"],
                     "scheduled_at": {"$regex": payload.scheduled_at[:10]}})) + 1}
    await db.appointments.insert_one(doc)
    await audit(user, "appointment.create", "appointment", doc["id"])
    return strip_id(doc)

@api_router.patch("/appointments/{aid}/status")
async def update_appointment_status(aid: str, body: Dict[str, str],
                                    user: dict = Depends(get_current_user)):
    status = body.get("status")
    if status not in ("scheduled", "checked_in", "in_progress", "completed", "cancelled", "no_show"):
        raise HTTPException(status_code=400, detail="Invalid status")
    await db.appointments.update_one({"id": aid, "tenant_id": user["tenant_id"]},
                                     {"$set": {"status": status, "updated_at": now_iso()}})
    return {"ok": True}

# ==================== CONSULTATIONS ====================
@api_router.get("/consultations")
async def list_consultations(patient_id: Optional[str] = None,
                             user: dict = Depends(get_current_user)):
    filt = {"tenant_id": user["tenant_id"]}
    if patient_id:
        filt["patient_id"] = patient_id
    if user["role"] == "doctor":
        filt["doctor_id"] = user["id"]
    items = await db.consultations.find(filt).sort("created_at", -1).to_list(200)
    return [strip_id(x) for x in items]

@api_router.post("/consultations")
async def create_consultation(payload: ConsultationIn,
                              user: dict = Depends(require_roles("doctor", "nurse", "tenant_admin", "super_admin"))):
    doc = {"id": new_id(), "tenant_id": user["tenant_id"],
           "doctor_id": user["id"], "doctor_name": user["name"],
           **payload.model_dump(),
           "created_at": now_iso()}
    await db.consultations.insert_one(doc)
    if payload.appointment_id:
        await db.appointments.update_one(
            {"id": payload.appointment_id},
            {"$set": {"status": "completed", "consultation_id": doc["id"]}})
    await audit(user, "consultation.create", "consultation", doc["id"])
    return strip_id(doc)

@api_router.get("/consultations/{cid}")
async def get_consultation(cid: str, user: dict = Depends(get_current_user)):
    c = await db.consultations.find_one({"id": cid, "tenant_id": user["tenant_id"]})
    if not c:
        raise HTTPException(status_code=404, detail="Not found")
    return strip_id(c)

# ==================== AI CLINICAL SUMMARY ====================
class AiSummaryIn(BaseModel):
    chief_complaint: str = ""
    subjective: str = ""
    objective: str = ""
    assessment: str = ""
    plan: str = ""
    vitals: Dict[str, Any] = {}
    diagnoses: List[Dict[str, str]] = []
    prescriptions: List[Dict[str, Any]] = []

@api_router.post("/ai/summarize-notes")
async def ai_summarize(payload: AiSummaryIn, user: dict = Depends(get_current_user)):
    if user["role"] not in ("doctor", "tenant_admin", "super_admin", "nurse"):
        raise HTTPException(status_code=403, detail="Not allowed")
    system_msg = (
        "You are a senior clinician assistant. Given SOAP consultation notes, produce a "
        "concise, professional clinical summary (max 180 words) with sections: "
        "Impression, Key Findings, Plan, Follow-up. Use bullet points where helpful. "
        "Never fabricate values not present in the notes."
    )
    prompt = f"""Chief Complaint: {payload.chief_complaint}

Subjective: {payload.subjective}

Objective: {payload.objective}

Vitals: {payload.vitals}

Assessment: {payload.assessment}

Diagnoses: {', '.join(d.get('label','') for d in payload.diagnoses) or 'N/A'}

Plan: {payload.plan}

Prescriptions: {'; '.join(f"{p.get('drug','')} {p.get('dose','')}" for p in payload.prescriptions) or 'None'}

Generate the clinical summary now."""
    try:
        chat = LlmChat(
            api_key=os.environ["EMERGENT_LLM_KEY"],
            session_id=f"soap-{new_id()}",
            system_message=system_msg,
        ).with_model("gemini", "gemini-3-flash-preview")
        result = await chat.send_message(UserMessage(text=prompt))
        text = result if isinstance(result, str) else getattr(result, "content", str(result))
        return {"summary": text}
    except Exception as e:
        logging.exception("AI summary failed")
        raise HTTPException(status_code=502, detail=f"AI service error: {str(e)[:200]}")

# ==================== BILLING / INVOICES ====================
@api_router.get("/invoices")
async def list_invoices(patient_id: Optional[str] = None,
                        status: Optional[str] = None,
                        user: dict = Depends(get_current_user)):
    filt = {"tenant_id": user["tenant_id"]}
    if patient_id:
        filt["patient_id"] = patient_id
    if status:
        filt["status"] = status
    items = await db.invoices.find(filt).sort("created_at", -1).to_list(200)
    for it in items:
        p = await db.patients.find_one({"id": it.get("patient_id")}, {"name": 1, "mrn": 1})
        it["patient_name"] = p.get("name") if p else "—"
        it["patient_mrn"] = p.get("mrn") if p else ""
    return [strip_id(x) for x in items]

@api_router.post("/invoices")
async def create_invoice(payload: InvoiceIn, user: dict = Depends(get_current_user)):
    subtotal = sum(float(i.get("qty", 1)) * float(i.get("unit_price", 0)) for i in payload.items)
    tax = subtotal * (payload.tax_percent / 100.0)
    total = round(subtotal + tax - payload.discount, 2)
    inv_no = f"INV-{datetime.now(timezone.utc).strftime('%Y%m%d')}-{secrets.token_hex(3).upper()}"
    doc = {"id": new_id(), "tenant_id": user["tenant_id"],
           "invoice_no": inv_no,
           "patient_id": payload.patient_id, "items": payload.items,
           "subtotal": round(subtotal, 2), "tax_percent": payload.tax_percent,
           "tax": round(tax, 2), "discount": payload.discount,
           "total": total, "amount_paid": 0.0, "status": "unpaid",
           "currency": "INR", "notes": payload.notes,
           "created_by": user["id"], "created_at": now_iso()}
    await db.invoices.insert_one(doc)
    await audit(user, "invoice.create", "invoice", doc["id"], {"total": total})
    return strip_id(doc)

@api_router.get("/invoices/{iid}")
async def get_invoice(iid: str, user: dict = Depends(get_current_user)):
    inv = await db.invoices.find_one({"id": iid, "tenant_id": user["tenant_id"]})
    if not inv:
        raise HTTPException(status_code=404, detail="Not found")
    p = await db.patients.find_one({"id": inv.get("patient_id")})
    return {"invoice": strip_id(inv), "patient": strip_id(p)}

# ==================== PAYMENTS (Razorpay) ====================
@api_router.get("/payments/config")
async def payments_config(user: dict = Depends(get_current_user)):
    return {"razorpay_key_id": os.environ.get("RAZORPAY_KEY_ID", ""),
            "currency": "INR"}

@api_router.post("/payments/create-order")
async def create_order(body: Dict[str, Any], user: dict = Depends(get_current_user)):
    invoice_id = body.get("invoice_id")
    inv = await db.invoices.find_one({"id": invoice_id, "tenant_id": user["tenant_id"]})
    if not inv:
        raise HTTPException(status_code=404, detail="Invoice not found")
    amount_paise = int(round((inv["total"] - inv.get("amount_paid", 0)) * 100))
    if amount_paise <= 0:
        raise HTTPException(status_code=400, detail="Invoice already paid")
    key_id = os.environ.get("RAZORPAY_KEY_ID", "")
    if not key_id or "placeholder" in key_id:
        # MOCK order (dev mode when no real Razorpay key)
        order_id = f"order_mock_{secrets.token_hex(8)}"
        await db.payments.insert_one({
            "id": new_id(), "tenant_id": user["tenant_id"],
            "invoice_id": invoice_id, "order_id": order_id,
            "amount": amount_paise, "currency": "INR",
            "status": "created", "mode": "mock",
            "created_at": now_iso(),
        })
        return {"order_id": order_id, "amount": amount_paise, "currency": "INR",
                "key_id": key_id or "rzp_test_mock", "mock": True}
    try:
        rz = get_razorpay()
        rz_order = rz.order.create({
            "amount": amount_paise, "currency": "INR",
            "receipt": inv["invoice_no"][:40], "payment_capture": 1,
        })
        await db.payments.insert_one({
            "id": new_id(), "tenant_id": user["tenant_id"],
            "invoice_id": invoice_id, "order_id": rz_order["id"],
            "amount": amount_paise, "currency": "INR",
            "status": "created", "mode": "razorpay",
            "created_at": now_iso(),
        })
        return {"order_id": rz_order["id"], "amount": amount_paise, "currency": "INR",
                "key_id": key_id, "mock": False}
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"Razorpay error: {str(e)[:200]}")

@api_router.post("/payments/verify")
async def verify_payment(body: Dict[str, Any], user: dict = Depends(get_current_user)):
    order_id = body.get("razorpay_order_id") or body.get("order_id")
    payment_id = body.get("razorpay_payment_id") or f"pay_mock_{secrets.token_hex(6)}"
    signature = body.get("razorpay_signature", "")
    invoice_id = body.get("invoice_id")

    payment_doc = await db.payments.find_one({"order_id": order_id, "tenant_id": user["tenant_id"]})
    if not payment_doc:
        raise HTTPException(status_code=404, detail="Order not found")

    is_mock = payment_doc.get("mode") == "mock"
    if not is_mock:
        try:
            rz = get_razorpay()
            rz.utility.verify_payment_signature({
                "razorpay_order_id": order_id,
                "razorpay_payment_id": payment_id,
                "razorpay_signature": signature,
            })
        except Exception:
            await db.payments.update_one({"order_id": order_id}, {"$set": {"status": "failed"}})
            raise HTTPException(status_code=400, detail="Signature verification failed")

    await db.payments.update_one({"order_id": order_id},
                                 {"$set": {"status": "paid", "payment_id": payment_id,
                                           "paid_at": now_iso()}})
    inv = await db.invoices.find_one({"id": invoice_id})
    if inv:
        new_paid = inv.get("amount_paid", 0) + (payment_doc["amount"] / 100.0)
        status = "paid" if new_paid >= inv["total"] else "partial"
        await db.invoices.update_one({"id": invoice_id},
                                     {"$set": {"amount_paid": new_paid, "status": status,
                                               "paid_at": now_iso() if status == "paid" else None}})
    await audit(user, "payment.verify", "invoice", invoice_id or "",
                {"amount": payment_doc["amount"] / 100.0})
    return {"ok": True, "status": "paid", "mock": is_mock}

# ==================== DEPARTMENTS & SERVICES ====================
@api_router.get("/departments")
async def list_departments(user: dict = Depends(get_current_user)):
    items = await db.departments.find({"tenant_id": user["tenant_id"]}).to_list(200)
    return [strip_id(x) for x in items]

@api_router.post("/departments")
async def create_department(payload: DepartmentIn, user: dict = Depends(require_roles("tenant_admin"))):
    doc = {"id": new_id(), "tenant_id": user["tenant_id"], **payload.model_dump(),
           "created_at": now_iso()}
    await db.departments.insert_one(doc)
    return strip_id(doc)

@api_router.get("/services")
async def list_services(user: dict = Depends(get_current_user)):
    items = await db.services.find({"tenant_id": user["tenant_id"]}).to_list(500)
    return [strip_id(x) for x in items]

@api_router.post("/services")
async def create_service(payload: ServiceIn, user: dict = Depends(require_roles("tenant_admin"))):
    doc = {"id": new_id(), "tenant_id": user["tenant_id"], **payload.model_dump(),
           "created_at": now_iso()}
    await db.services.insert_one(doc)
    return strip_id(doc)

# ==================== USERS / STAFF ====================
@api_router.get("/users")
async def list_users(role: Optional[str] = None, user: dict = Depends(get_current_user)):
    filt = {"tenant_id": user["tenant_id"]}
    if role:
        filt["role"] = role
    items = await db.users.find(filt, {"password_hash": 0}).to_list(500)
    return [strip_id(x) for x in items]

# ==================== DASHBOARD ====================
@api_router.get("/dashboard/stats")
async def dashboard_stats(user: dict = Depends(get_current_user)):
    tid = user["tenant_id"]
    today = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    total_patients = await db.patients.count_documents({"tenant_id": tid})
    appts_today = await db.appointments.count_documents({
        "tenant_id": tid, "scheduled_at": {"$regex": f"^{today}"}
    })
    consults_today = await db.consultations.count_documents({
        "tenant_id": tid, "created_at": {"$regex": f"^{today}"}
    })
    # revenue: sum of invoice.amount_paid this month
    month = datetime.now(timezone.utc).strftime("%Y-%m")
    invoices = await db.invoices.find({"tenant_id": tid,
                                        "created_at": {"$regex": f"^{month}"}}).to_list(1000)
    revenue_month = sum(i.get("amount_paid", 0) for i in invoices)
    outstanding = sum(i.get("total", 0) - i.get("amount_paid", 0) for i in invoices if i.get("status") != "paid")

    # Trend: last 7 days
    trend = []
    for i in range(6, -1, -1):
        d = (datetime.now(timezone.utc) - timedelta(days=i)).strftime("%Y-%m-%d")
        appts = await db.appointments.count_documents({"tenant_id": tid,
                                                        "scheduled_at": {"$regex": f"^{d}"}})
        consults = await db.consultations.count_documents({"tenant_id": tid,
                                                            "created_at": {"$regex": f"^{d}"}})
        trend.append({"date": d, "appointments": appts, "consultations": consults})

    # Department distribution
    dept_agg = {}
    async for a in db.appointments.find({"tenant_id": tid}):
        did = a.get("department_id") or "general"
        dept_agg[did] = dept_agg.get(did, 0) + 1
    depts = await db.departments.find({"tenant_id": tid}).to_list(50)
    dept_map = {d["id"]: d["name"] for d in depts}
    dept_map["general"] = "General"
    dept_data = [{"name": dept_map.get(k, "Other"), "value": v} for k, v in dept_agg.items()]

    upcoming = await db.appointments.find({
        "tenant_id": tid, "scheduled_at": {"$gte": datetime.now(timezone.utc).isoformat()},
        "status": {"$in": ["scheduled", "checked_in"]}
    }).sort("scheduled_at", 1).to_list(6)
    for u in upcoming:
        p = await db.patients.find_one({"id": u.get("patient_id")}, {"name": 1, "mrn": 1})
        d = await db.users.find_one({"id": u.get("doctor_id")}, {"name": 1})
        u["patient_name"] = p.get("name") if p else "—"
        u["patient_mrn"] = p.get("mrn") if p else ""
        u["doctor_name"] = d.get("name") if d else "—"

    return {
        "kpis": {
            "total_patients": total_patients,
            "appointments_today": appts_today,
            "consultations_today": consults_today,
            "revenue_month": round(revenue_month, 2),
            "outstanding": round(outstanding, 2),
            "occupancy_pct": 68,  # placeholder for IPD when built
        },
        "trend": trend,
        "department_distribution": dept_data,
        "upcoming_appointments": [strip_id(u) for u in upcoming],
    }

# ==================== AUDIT LOGS ====================
@api_router.get("/audit-logs")
async def get_audit_logs(limit: int = 100, user: dict = Depends(require_roles("tenant_admin"))):
    filt = {"tenant_id": user["tenant_id"]}
    items = await db.audit_logs.find(filt).sort("at", -1).to_list(limit)
    return [strip_id(x) for x in items]

# ==================== ROOT ====================
@api_router.get("/")
async def root():
    return {"service": "HMS SaaS API", "version": "1.0.0", "status": "healthy"}

# Include router BEFORE middleware to avoid issues
app.include_router(api_router)

# CORS
frontend_url = os.environ.get("FRONTEND_URL", "http://localhost:3000")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[frontend_url, "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(level=logging.INFO,
                    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

# ==================== SEEDING ====================
DEMO_TENANT_SUB = "demo"

async def seed_demo():
    await db.users.create_index("email", unique=True)
    await db.patients.create_index([("tenant_id", 1), ("mrn", 1)])
    await db.appointments.create_index([("tenant_id", 1), ("scheduled_at", 1)])
    await db.login_attempts.create_index("identifier")

    # Super admin
    admin_email = os.environ["ADMIN_EMAIL"].lower()
    admin_pw = os.environ["ADMIN_PASSWORD"]
    if not await db.users.find_one({"email": admin_email}):
        await db.users.insert_one({
            "id": new_id(), "email": admin_email, "name": "Platform Admin",
            "role": "super_admin", "tenant_id": None,
            "password_hash": hash_password(admin_pw),
            "active": True, "created_at": now_iso(),
        })
        logger.info(f"Seeded super_admin: {admin_email}")

    # Demo tenant
    tenant = await db.tenants.find_one({"subdomain": DEMO_TENANT_SUB})
    if not tenant:
        tenant = {"id": new_id(), "name": "Sunrise Multispecialty Hospital",
                  "subdomain": DEMO_TENANT_SUB, "plan": "professional",
                  "country": "IN", "currency": "INR", "timezone": "Asia/Kolkata",
                  "primary_color": "#059669", "active": True,
                  "created_at": now_iso()}
        await db.tenants.insert_one(tenant)
        logger.info("Seeded demo tenant")
    tid = tenant["id"]

    # Demo users
    demo_users = [
        ("hospital@hms.com", "Hospital@123", "Dr. Rajesh Kapoor", "tenant_admin"),
        ("doctor@hms.com", "Doctor@123", "Dr. Priya Sharma", "doctor"),
        ("reception@hms.com", "Reception@123", "Anita Verma", "receptionist"),
        ("patient@hms.com", "Patient@123", "Amit Patel", "patient"),
    ]
    doctor_id = None
    for email, pw, name, role in demo_users:
        existing = await db.users.find_one({"email": email})
        if not existing:
            uid = new_id()
            await db.users.insert_one({
                "id": uid, "email": email, "name": name, "role": role,
                "tenant_id": tid, "password_hash": hash_password(pw),
                "active": True, "created_at": now_iso(),
            })
            if role == "doctor":
                doctor_id = uid
            if role == "patient":
                mrn = await next_mrn(tid)
                await db.patients.insert_one({
                    "id": new_id(), "tenant_id": tid, "mrn": mrn,
                    "user_id": uid, "name": name, "gender": "male",
                    "dob": "1990-06-15",
                    "phone": "+91 98765 43210", "email": email,
                    "blood_group": "O+", "allergies": ["Penicillin"],
                    "created_at": now_iso(),
                })
        else:
            if role == "doctor":
                doctor_id = existing["id"]

    if not doctor_id:
        d = await db.users.find_one({"tenant_id": tid, "role": "doctor"})
        doctor_id = d["id"] if d else None

    # Departments
    if await db.departments.count_documents({"tenant_id": tid}) == 0:
        depts = [
            ("General Medicine", "GM"),
            ("Cardiology", "CARD"),
            ("Orthopedics", "ORTHO"),
            ("Pediatrics", "PED"),
            ("Dermatology", "DERM"),
        ]
        for name, code in depts:
            await db.departments.insert_one({"id": new_id(), "tenant_id": tid,
                                              "name": name, "code": code,
                                              "created_at": now_iso()})

    # Services
    if await db.services.count_documents({"tenant_id": tid}) == 0:
        svcs = [
            ("General Consultation", "consultation", 500),
            ("Specialist Consultation", "consultation", 1200),
            ("Complete Blood Count", "lab", 350),
            ("Lipid Profile", "lab", 800),
            ("Chest X-Ray", "radiology", 600),
            ("ECG", "diagnostics", 400),
            ("Room - General Ward (per day)", "ipd", 2500),
            ("Room - Private (per day)", "ipd", 6000),
        ]
        for name, cat, price in svcs:
            await db.services.insert_one({"id": new_id(), "tenant_id": tid,
                                           "name": name, "category": cat, "price": price,
                                           "created_at": now_iso()})

    # Demo patients (if only 1)
    if await db.patients.count_documents({"tenant_id": tid}) < 5:
        sample = [
            ("Rohan Mehta", "male", "1985-03-22", "+91 90000 11111", "B+", []),
            ("Sneha Iyer", "female", "1992-11-05", "+91 90000 22222", "A+", ["Sulfa drugs"]),
            ("Vikram Singh", "male", "1978-07-14", "+91 90000 33333", "O-", []),
            ("Kavya Reddy", "female", "2001-01-30", "+91 90000 44444", "AB+", []),
            ("Mohammed Khan", "male", "1965-09-18", "+91 90000 55555", "A-", ["Aspirin"]),
        ]
        for name, gender, dob, phone, bg, allergies in sample:
            mrn = await next_mrn(tid)
            await db.patients.insert_one({
                "id": new_id(), "tenant_id": tid, "mrn": mrn,
                "name": name, "gender": gender, "dob": dob, "phone": phone,
                "blood_group": bg, "allergies": allergies,
                "created_at": now_iso(),
            })

    # Sample appointments
    if doctor_id and await db.appointments.count_documents({"tenant_id": tid}) < 4:
        patients_list = await db.patients.find({"tenant_id": tid}).to_list(10)
        depts_list = await db.departments.find({"tenant_id": tid}).to_list(10)
        base = datetime.now(timezone.utc).replace(hour=10, minute=0, second=0, microsecond=0)
        for i, p in enumerate(patients_list[:5]):
            when = (base + timedelta(hours=i)).isoformat()
            await db.appointments.insert_one({
                "id": new_id(), "tenant_id": tid,
                "patient_id": p["id"], "doctor_id": doctor_id,
                "department_id": depts_list[i % len(depts_list)]["id"] if depts_list else None,
                "scheduled_at": when, "reason": "General check-up",
                "mode": "in_person", "status": "scheduled",
                "token": i + 1, "created_at": now_iso(),
            })

    # Sample invoice
    if await db.invoices.count_documents({"tenant_id": tid}) < 2:
        patients_list = await db.patients.find({"tenant_id": tid}).to_list(5)
        for p in patients_list[:2]:
            items = [{"service": "General Consultation", "qty": 1, "unit_price": 500},
                     {"service": "Complete Blood Count", "qty": 1, "unit_price": 350}]
            subtotal = 850
            tax = 153
            total = 1003
            await db.invoices.insert_one({
                "id": new_id(), "tenant_id": tid,
                "invoice_no": f"INV-DEMO-{secrets.token_hex(3).upper()}",
                "patient_id": p["id"], "items": items,
                "subtotal": subtotal, "tax_percent": 18, "tax": tax,
                "discount": 0, "total": total, "amount_paid": 0,
                "status": "unpaid", "currency": "INR",
                "created_at": now_iso(),
            })

@app.on_event("startup")
async def _startup():
    try:
        await seed_demo()
    except Exception:
        logger.exception("Seed failed")

@app.on_event("shutdown")
async def _shutdown():
    client.close()
