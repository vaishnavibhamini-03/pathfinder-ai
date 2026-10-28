from sqlalchemy.orm import Session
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
