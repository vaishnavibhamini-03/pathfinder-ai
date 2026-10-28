from sqlalchemy import Column, Integer, String, Boolean, ForeignKey, DateTime, JSON, Text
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
