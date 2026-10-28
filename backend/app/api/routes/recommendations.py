from fastapi import APIRouter, Depends, HTTPException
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
