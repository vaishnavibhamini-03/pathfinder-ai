import os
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
