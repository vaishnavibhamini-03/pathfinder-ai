from fastapi import APIRouter, Depends, HTTPException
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
