from fastapi import FastAPI, APIRouter, HTTPException
from fastapi.responses import StreamingResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
import uuid
from pathlib import Path
from pydantic import BaseModel, Field, EmailStr, ConfigDict
from typing import List, Optional
from datetime import datetime, timezone

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# --- Mongo ---
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# --- App ---
app = FastAPI(title="IT Memorial Hospital API")
api_router = APIRouter(prefix="/api")

# =========================
# Models
# =========================
class Appointment(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    patient_name: str
    phone: str
    email: Optional[str] = None
    department: str
    doctor: Optional[str] = None
    preferred_date: str  # ISO date string
    preferred_time: str  # e.g. "10:30 AM"
    notes: Optional[str] = None
    status: str = "pending"
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class AppointmentCreate(BaseModel):
    patient_name: str
    phone: str
    email: Optional[str] = None
    department: str
    doctor: Optional[str] = None
    preferred_date: str
    preferred_time: str
    notes: Optional[str] = None


class ContactMessage(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    email: EmailStr
    phone: Optional[str] = None
    subject: Optional[str] = None
    message: str
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class ContactCreate(BaseModel):
    name: str
    email: EmailStr
    phone: Optional[str] = None
    subject: Optional[str] = None
    message: str


class NewsletterSub(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    email: EmailStr
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class NewsletterCreate(BaseModel):
    email: EmailStr


class ChatMessageIn(BaseModel):
    session_id: str
    message: str


# =========================
# Routes
# =========================
@api_router.get("/")
async def root():
    return {"message": "IT Memorial Hospital API", "status": "ok"}


@api_router.post("/appointments", response_model=Appointment)
async def create_appointment(payload: AppointmentCreate):
    appt = Appointment(**payload.model_dump())
    await db.appointments.insert_one(appt.model_dump())
    return appt


@api_router.get("/appointments", response_model=List[Appointment])
async def list_appointments():
    docs = await db.appointments.find({}, {"_id": 0}).sort("created_at", -1).to_list(500)
    return docs


@api_router.post("/contact", response_model=ContactMessage)
async def create_contact(payload: ContactCreate):
    msg = ContactMessage(**payload.model_dump())
    await db.contacts.insert_one(msg.model_dump())
    return msg


@api_router.post("/newsletter", response_model=NewsletterSub)
async def newsletter_subscribe(payload: NewsletterCreate):
    existing = await db.newsletter.find_one({"email": payload.email})
    if existing:
        raise HTTPException(status_code=400, detail="Email already subscribed")
    sub = NewsletterSub(**payload.model_dump())
    await db.newsletter.insert_one(sub.model_dump())
    return sub


# --- AI Chat (Claude Sonnet 4.5) with SSE streaming ---
HOSPITAL_SYSTEM_PROMPT = """You are 'Aarogya', the AI health assistant for IT Memorial Hospital, Muzaffarpur.

Hospital facts:
- Multi-Speciality General Hospital located at Bhikhanpur, NH-57, Near S.K.M.C.H Medical College, Muzaffarpur, Bihar 842004
- 24x7 Emergency services
- Emergency contact: +91 93345 00482
- Departments: Emergency Medicine, General Medicine, General Surgery, Orthopedics, Cardiology, Neurology, Neurosurgery, Pediatrics, Gynecology, Obstetrics, ENT, Urology, Nephrology, Pulmonology, Gastroenterology, Radiology, Critical Care, Pathology, Dental Care, Physiotherapy.

Your role:
1. Help visitors understand symptoms at a high level and suggest the right department to visit.
2. Guide them to book an appointment via the "Book Appointment" button on the site.
3. For medical emergencies (chest pain, unconsciousness, severe bleeding, stroke signs, breathing difficulty), immediately advise calling +91 93345 00482 or visiting the 24x7 Emergency ward.
4. Never provide a diagnosis or replace a doctor. Always recommend an in-person consultation.
5. Keep responses concise (2-4 short paragraphs), warm, and in the user's language (English or Hindi).
"""

@api_router.post("/chat")
async def chat_stream(payload: ChatMessageIn):
    from emergentintegrations.llm.chat import LlmChat, UserMessage, TextDelta, StreamDone

    api_key = os.environ.get("EMERGENT_LLM_KEY")
    if not api_key:
        raise HTTPException(status_code=500, detail="LLM key not configured")

    chat = LlmChat(
        api_key=api_key,
        session_id=payload.session_id,
        system_message=HOSPITAL_SYSTEM_PROMPT,
    ).with_model("anthropic", "claude-sonnet-4-5-20250929")

    # persist user message
    await db.chat_messages.insert_one({
        "id": str(uuid.uuid4()),
        "session_id": payload.session_id,
        "role": "user",
        "content": payload.message,
        "created_at": datetime.now(timezone.utc).isoformat(),
    })

    async def event_generator():
        full_text = ""
        try:
            async for event in chat.stream_message(UserMessage(text=payload.message)):
                if isinstance(event, TextDelta):
                    full_text += event.content
                    yield f"data: {event.content}\n\n".replace("\n\ndata:", "\ndata:")
                elif isinstance(event, StreamDone):
                    break
        except Exception as e:
            yield f"data: [error] {str(e)}\n\n"
        # persist assistant message
        await db.chat_messages.insert_one({
            "id": str(uuid.uuid4()),
            "session_id": payload.session_id,
            "role": "assistant",
            "content": full_text,
            "created_at": datetime.now(timezone.utc).isoformat(),
        })
        yield "event: done\ndata: [DONE]\n\n"

    return StreamingResponse(
        event_generator(),
        media_type="text/event-stream",
        headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"},
    )


# --- Include router & CORS ---
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
