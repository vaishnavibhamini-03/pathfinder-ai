from typing import List, Tuple
from app.services.ai_service import normalize_skill

def calculate_skill_gap(user_skills: List[str], required_skills: List[str]) -> Tuple[List[str], List[str]]:
    normalized_user = [normalize_skill(s) for s in user_skills]
    normalized_req = [normalize_skill(s) for s in required_skills]
    
    matched = list(set(normalized_user) & set(normalized_req))
    missing = list(set(normalized_req) - set(normalized_user))
    
    return matched, missing
