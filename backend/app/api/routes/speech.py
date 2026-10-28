import logging
from typing import Optional
from fastapi import APIRouter
from pydantic import BaseModel
from app.services.speech_service import (
    get_speech_service_info,
    SpeechTranscriptionResult,
)

logger = logging.getLogger(__name__)

router = APIRouter()

class TranscribeRequest(BaseModel):
    audio_base64: Optional[str] = None
    mime_type: Optional[str] = "audio/webm"
    language: Optional[str] = "en"


@router.get("/status")
def speech_status():
    """
    Returns speech status indicating browser-native STT and TTS architecture.
    No BHASHINI or external cloud credentials are required.
    """
    info = get_speech_service_info()
    return {
        "status": info.status,
        "provider": info.provider,
        "speech_to_text": info.speech_to_text,
        "text_to_speech": info.text_to_speech,
        "supported_languages": info.supported_languages,
        "requires_credentials": info.requires_credentials,
        "notes": info.notes,
    }


@router.post("/transcribe", response_model=SpeechTranscriptionResult)
def transcribe_speech(req: TranscribeRequest):
    """
    Informational endpoint. Primary STT is performed directly in-browser using Web Speech API.
    """
    target_lang = "te" if (req.language or "").lower().startswith("te") else "en"
    return SpeechTranscriptionResult(
        status="success",
        text="",
        language=target_lang,
        provider="browser_native",
        is_mock=False,
        message="LIFEPath AI uses browser-native Web Speech API for real-time speech-to-text without cloud API dependency.",
    )
