from fastapi import APIRouter, Depends, HTTPException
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
