from fastapi import APIRouter, Depends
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
