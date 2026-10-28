from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.routes import profile, assessment, recommendations, skill_gaps, learning_path, auth, skills, speech
from app.database.connection import engine
from app.models import schema

schema.Base.metadata.create_all(bind=engine)

app = FastAPI(title="LIFEPath AI Backend")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix="/api/auth", tags=["auth"])
app.include_router(profile.router, prefix="/api/profile", tags=["profile"])
app.include_router(assessment.router, prefix="/api/assessment", tags=["assessment"])
app.include_router(skills.router, prefix="/api/skills", tags=["skills"])
app.include_router(recommendations.router, prefix="/api/recommendations", tags=["recommendations"])
app.include_router(skill_gaps.router, prefix="/api/skill-gaps", tags=["skill-gaps"])
app.include_router(learning_path.router, prefix="/api/learning-path", tags=["learning-path"])
app.include_router(speech.router, prefix="/api/speech", tags=["speech"])

@app.get("/api/health")
def health_check():
    return {"status": "ok"}
