const fs = require('fs');
const path = require('path');

const dirs = [
  'backend/app/api/routes',
  'backend/app/services',
  'backend/app/models',
  'backend/app/schemas',
  'backend/app/database'
];

dirs.forEach(d => fs.mkdirSync(d, { recursive: true }));

const files = {
  'backend/app/main.py': `from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.routes import profile, assessment, recommendations, skill_gaps, learning_path, auth, skills
from app.database.connection import engine
from app.models import schema

schema.Base.metadata.create_all(bind=engine)

app = FastAPI(title="LIFEPath AI Backend")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix="/api/auth", tags=["auth"])
app.include_router(profile.router, prefix="/api/profile", tags=["profile"])
app.include_router(assessment.router, prefix="/api/assessment", tags=["assessment"])
app.include_router(skills.router, prefix="/api/skills", tags=["skills"])
app.include_router(recommendations.router, prefix="/api/recommendations", tags=["recommendations"])
app.include_router(skill_gaps.router, prefix="/api/skill-gaps", tags=["skill-gaps"])
app.include_router(learning_path.router, prefix="/api/learning-path", tags=["learning-path"])

@app.get("/api/health")
def health_check():
    return {"status": "ok"}
`,
  'backend/app/database/connection.py': `import os
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base

# Fallback to local SQLite if Supabase URL is not provided
DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./lifepath.db")

if DATABASE_URL.startswith("sqlite"):
    engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})
else:
    engine = create_engine(DATABASE_URL)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
`,
  'backend/app/models/schema.py': `from sqlalchemy import Column, Integer, String, Boolean, ForeignKey, DateTime, JSON, Text
from sqlalchemy.orm import declarative_base, relationship
from datetime import datetime, timezone

Base = declarative_base()

class UserProfile(Base):
    __tablename__ = "profiles"
    
    user_id = Column(String, primary_key=True, index=True)
    full_name = Column(String)
    preferred_language = Column(String, default="en")
    education_level = Column(String)
    qualification = Column(String)
    skills = Column(JSON) # Array of skills
    experience = Column(Text)
    current_livelihood = Column(String)
    interests = Column(JSON) # Array of interests
    employment_preference = Column(String)
    location_context = Column(String)
    assessment_status = Column(String, default="not_started")
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))

class AssessmentSession(Base):
    __tablename__ = "assessment_sessions"
    
    session_id = Column(String, primary_key=True, index=True)
    user_id = Column(String, index=True)
    status = Column(String, default="in_progress")
    started_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    completed_at = Column(DateTime, nullable=True)

class AssessmentResponse(Base):
    __tablename__ = "assessment_responses"
    
    id = Column(Integer, primary_key=True, index=True)
    session_id = Column(String, ForeignKey("assessment_sessions.session_id"))
    question_id = Column(String)
    response = Column(Text)
    language = Column(String)
    timestamp = Column(DateTime, default=lambda: datetime.now(timezone.utc))

class Skill(Base):
    __tablename__ = "skills"
    
    skill_id = Column(String, primary_key=True, index=True)
    skill_name = Column(String)
    category = Column(String)
    description = Column(Text)
    aliases = Column(JSON)

class Pathway(Base):
    __tablename__ = "pathways"
    
    pathway_id = Column(String, primary_key=True, index=True)
    title = Column(String)
    description = Column(Text)
    employment_type = Column(String)
    required_skills = Column(JSON) # Array of skill_ids
    preferred_education = Column(String)
    nsqf_reference = Column(String)

class NsqfQualification(Base):
    __tablename__ = "nsqf_qualifications"
    
    nsqf_id = Column(String, primary_key=True, index=True)
    qualification_name = Column(String)
    nsqf_level = Column(String)
    qualification_code = Column(String)
    sector = Column(String)
    job_role = Column(String)
    source_reference = Column(String)

class Recommendation(Base):
    __tablename__ = "recommendations"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(String, index=True)
    pathway_id = Column(String, ForeignKey("pathways.pathway_id"))
    why_it_matches = Column(Text)
    matched_skills = Column(JSON)
    missing_skills = Column(JSON)
    recommended_training = Column(JSON)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
`,
  'backend/app/schemas/schemas.py': `from pydantic import BaseModel
from typing import List, Optional, Any
from datetime import datetime

class AssessmentStartRequest(BaseModel):
    user_id: str

class AssessmentResponseRequest(BaseModel):
    question_id: str
    response: str
    language: str = "en"

class ProfileUpdate(BaseModel):
    full_name: Optional[str] = None
    preferred_language: Optional[str] = None
    education_level: Optional[str] = None
    qualification: Optional[str] = None
    skills: Optional[List[str]] = None
    experience: Optional[str] = None
    current_livelihood: Optional[str] = None
    interests: Optional[List[str]] = None
    employment_preference: Optional[str] = None
    assessment_status: Optional[str] = None
`,
  'backend/app/api/routes/__init__.py': '',
  'backend/app/api/routes/auth.py': `from fastapi import APIRouter\nrouter = APIRouter()`,
  'backend/app/api/routes/profile.py': `from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database.connection import get_db
from app.models.schema import UserProfile
from app.schemas.schemas import ProfileUpdate

router = APIRouter()

@router.get("/{user_id}")
def get_profile(user_id: str, db: Session = Depends(get_db)):
    profile = db.query(UserProfile).filter(UserProfile.user_id == user_id).first()
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")
    return profile

@router.put("/{user_id}")
def update_profile(user_id: str, profile_update: ProfileUpdate, db: Session = Depends(get_db)):
    profile = db.query(UserProfile).filter(UserProfile.user_id == user_id).first()
    if not profile:
        profile = UserProfile(user_id=user_id)
        db.add(profile)
    
    update_data = profile_update.dict(exclude_unset=True)
    for key, value in update_data.items():
        setattr(profile, key, value)
    
    db.commit()
    db.refresh(profile)
    return profile
`,
  'backend/app/api/routes/assessment.py': `from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database.connection import get_db
from app.models.schema import AssessmentSession, AssessmentResponse, UserProfile
from app.schemas.schemas import AssessmentStartRequest, AssessmentResponseRequest
import uuid
from app.services.profile_service import extract_and_update_profile

router = APIRouter()

@router.post("/start")
def start_assessment(req: AssessmentStartRequest, db: Session = Depends(get_db)):
    session_id = str(uuid.uuid4())
    session = AssessmentSession(session_id=session_id, user_id=req.user_id)
    db.add(session)
    db.commit()
    return {"session_id": session_id}

@router.post("/{session_id}/response")
def add_response(session_id: str, req: AssessmentResponseRequest, db: Session = Depends(get_db)):
    session = db.query(AssessmentSession).filter(AssessmentSession.session_id == session_id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
        
    resp = AssessmentResponse(
        session_id=session_id,
        question_id=req.question_id,
        response=req.response,
        language=req.language
    )
    db.add(resp)
    db.commit()
    return {"status": "ok"}

@router.post("/{session_id}/complete")
def complete_assessment(session_id: str, db: Session = Depends(get_db)):
    session = db.query(AssessmentSession).filter(AssessmentSession.session_id == session_id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
        
    import datetime
    session.status = "completed"
    session.completed_at = datetime.datetime.now(datetime.timezone.utc)
    
    # Trigger processing pipeline asynchronously or synchronously for prototype
    extract_and_update_profile(session.user_id, session_id, db)
    
    db.commit()
    return {"status": "completed"}
    
@router.get("/{session_id}")
def get_assessment(session_id: str, db: Session = Depends(get_db)):
    session = db.query(AssessmentSession).filter(AssessmentSession.session_id == session_id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    responses = db.query(AssessmentResponse).filter(AssessmentResponse.session_id == session_id).all()
    return {"session": session, "responses": responses}
`,
  'backend/app/api/routes/skills.py': `from fastapi import APIRouter\nrouter = APIRouter()`,
  'backend/app/api/routes/recommendations.py': `from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database.connection import get_db
from app.models.schema import Recommendation

router = APIRouter()

@router.get("/{user_id}")
def get_recommendations(user_id: str, db: Session = Depends(get_db)):
    recs = db.query(Recommendation).filter(Recommendation.user_id == user_id).all()
    if not recs:
        # Fallback to trigger generation if missing, but normally we pre-generate
        pass
    
    results = []
    for r in recs:
        results.append({
            "pathway": r.pathway_id,
            "why_it_matches": r.why_it_matches,
            "matched_skills": r.matched_skills or [],
            "missing_skills": r.missing_skills or [],
            "training": r.recommended_training or [],
            "nsqf_alignment": {} # TODO map nsqf
        })
    return {"recommendations": results}
`,
  'backend/app/api/routes/skill_gaps.py': `from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database.connection import get_db
from app.models.schema import Recommendation

router = APIRouter()

@router.get("/{user_id}")
def get_skill_gaps(user_id: str, db: Session = Depends(get_db)):
    recs = db.query(Recommendation).filter(Recommendation.user_id == user_id).all()
    if not recs:
        return {"skill_gaps": []}
    
    gaps = []
    for r in recs:
        matched = len(r.matched_skills) if r.matched_skills else 0
        missing = len(r.missing_skills) if r.missing_skills else 0
        total = matched + missing
        coverage = (matched / total * 100) if total > 0 else 0
        
        gaps.append({
            "pathway": r.pathway_id,
            "matched_skills": r.matched_skills or [],
            "missing_skills": r.missing_skills or [],
            "coverage_percentage": round(coverage)
        })
    return {"skill_gaps": gaps}
`,
  'backend/app/api/routes/learning_path.py': `from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.database.connection import get_db
from app.models.schema import Recommendation

router = APIRouter()

@router.get("/{user_id}")
def get_learning_path(user_id: str, db: Session = Depends(get_db)):
    recs = db.query(Recommendation).filter(Recommendation.user_id == user_id).all()
    if not recs:
        return {"learning_paths": []}
        
    paths = []
    for r in recs:
        steps = []
        if r.missing_skills:
            for idx, skill in enumerate(r.missing_skills):
                steps.append({
                    "step": idx + 1,
                    "objective": skill,
                    "status": "pending",
                    "description": f"Learn core concepts of {skill}"
                })
        
        paths.append({
            "pathway": r.pathway_id,
            "steps": steps
        })
    return {"learning_paths": paths}
`,
  'backend/app/services/__init__.py': '',
  'backend/app/services/ai_service.py': `import os
from dotenv import load_dotenv

load_dotenv()

AI_PROVIDER = os.getenv("AI_PROVIDER", "fallback")

def extract_structured_data(text: str) -> dict:
    """
    Abstract AI call to extract structured profile from text.
    If AI_PROVIDER is fallback or no key is present, use deterministic rules.
    """
    if AI_PROVIDER == "fallback":
        return _rule_based_extraction(text)
    
    # Placeholder for actual LLM implementation
    return _rule_based_extraction(text)

def _rule_based_extraction(text: str) -> dict:
    text_lower = text.lower()
    skills = []
    if "python" in text_lower: skills.append("Python Programming")
    if "excel" in text_lower or "spreadsheet" in text_lower: skills.append("Excel")
    if "communication" in text_lower or "talk" in text_lower: skills.append("Communication")
    
    return {
        "education": "Unknown",
        "skills": skills,
        "experience": "",
        "interests": [],
        "employment_preference": "undecided"
    }

def normalize_skill(skill_name: str) -> str:
    # Basic fallback normalization
    skill_lower = skill_name.lower().strip()
    if "python" in skill_lower: return "Python Programming"
    if "excel" in skill_lower: return "Excel"
    if "data entry" in skill_lower: return "Data Entry"
    if "communication" in skill_lower or "talk" in skill_lower: return "Communication"
    if "sql" in skill_lower: return "SQL"
    return skill_name.title()
`,
  'backend/app/services/profile_service.py': `from sqlalchemy.orm import Session
from app.models.schema import AssessmentResponse, UserProfile
from app.services.ai_service import extract_structured_data
from app.services.recommendation_service import generate_recommendations

def extract_and_update_profile(user_id: str, session_id: str, db: Session):
    responses = db.query(AssessmentResponse).filter(AssessmentResponse.session_id == session_id).all()
    
    combined_text = " ".join([r.response for r in responses if r.response])
    
    extracted = extract_structured_data(combined_text)
    
    profile = db.query(UserProfile).filter(UserProfile.user_id == user_id).first()
    if not profile:
        profile = UserProfile(user_id=user_id)
        db.add(profile)
        
    profile.skills = extracted.get("skills", [])
    profile.education_level = extracted.get("education", profile.education_level)
    profile.employment_preference = extracted.get("employment_preference", profile.employment_preference)
    profile.assessment_status = "completed"
    
    db.commit()
    
    # Now trigger recommendation pipeline
    generate_recommendations(user_id, db)
`,
  'backend/app/services/recommendation_service.py': `from sqlalchemy.orm import Session
from app.models.schema import UserProfile, Pathway, Recommendation
from app.services.skill_gap_service import calculate_skill_gap

# Seed sample pathways for prototype
def get_or_create_pathways(db: Session):
    if db.query(Pathway).count() == 0:
        p1 = Pathway(pathway_id="data-ops", title="Data Entry / Data Operations", 
                     employment_type="wage", required_skills=["Basic Computer Skills", "Data Entry", "Excel", "Attention to Detail", "Communication"])
        p2 = Pathway(pathway_id="customer-support", title="Customer Support",
                     employment_type="wage", required_skills=["Communication", "Customer Service", "Basic Computer Skills", "Problem Solving"])
        p3 = Pathway(pathway_id="python-dev", title="Python Developer",
                     employment_type="wage", required_skills=["Python Programming", "SQL", "Problem Solving"])
        db.add_all([p1, p2, p3])
        db.commit()
    return db.query(Pathway).all()

def generate_recommendations(user_id: str, db: Session):
    profile = db.query(UserProfile).filter(UserProfile.user_id == user_id).first()
    if not profile:
        return
        
    user_skills = profile.skills or []
    pathways = get_or_create_pathways(db)
    
    # Clear old recommendations
    db.query(Recommendation).filter(Recommendation.user_id == user_id).delete()
    
    new_recs = []
    for pathway in pathways:
        matched, missing = calculate_skill_gap(user_skills, pathway.required_skills)
        
        # Simple scoring logic: If they match at least 1 skill, recommend it.
        # Or recommend the top 2.
        if len(matched) > 0 or len(user_skills) == 0:
            rec = Recommendation(
                user_id=user_id,
                pathway_id=pathway.pathway_id,
                why_it_matches=f"Recommended because your profile includes {len(matched)} skills matching this pathway.",
                matched_skills=matched,
                missing_skills=missing,
                recommended_training=missing
            )
            new_recs.append(rec)
            
    # Save top 3
    new_recs.sort(key=lambda r: len(r.matched_skills), reverse=True)
    for rec in new_recs[:3]:
        db.add(rec)
        
    db.commit()
`,
  'backend/app/services/skill_gap_service.py': `from typing import List, Tuple
from app.services.ai_service import normalize_skill

def calculate_skill_gap(user_skills: List[str], required_skills: List[str]) -> Tuple[List[str], List[str]]:
    normalized_user = [normalize_skill(s) for s in user_skills]
    normalized_req = [normalize_skill(s) for s in required_skills]
    
    matched = list(set(normalized_user) & set(normalized_req))
    missing = list(set(normalized_req) - set(normalized_user))
    
    return matched, missing
`,
  'backend/app/services/nsqf_service.py': `from sqlalchemy.orm import Session
from app.models.schema import NsqfQualification

def get_placeholder_nsqf_data(db: Session):
    if db.query(NsqfQualification).count() == 0:
        q1 = NsqfQualification(
            nsqf_id="Q1",
            qualification_name="Domestic Data Entry Operator",
            nsqf_level="4",
            qualification_code="SSC/Q2212",
            sector="IT-ITeS",
            job_role="Data Entry",
            source_reference="NSDC Placeholder Data"
        )
        db.add(q1)
        db.commit()
`
};

for (const [filepath, content] of Object.entries(files)) {
  fs.writeFileSync(filepath, content);
}

console.log('Backend scaffolding created successfully.');
