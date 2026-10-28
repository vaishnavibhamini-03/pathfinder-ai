from sqlalchemy.orm import Session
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
