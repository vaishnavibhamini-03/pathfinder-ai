from pydantic import BaseModel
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
