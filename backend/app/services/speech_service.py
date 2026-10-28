"""
Browser-Native Speech Service for LIFEPath AI.
Replaces external cloud APIs (BHASHINI) with standard Web Speech APIs:
- Speech-to-Text: window.SpeechRecognition / window.webkitSpeechRecognition (en-IN, te-IN)
- Text-to-Speech: window.speechSynthesis (en-IN, te-IN)

No external API keys, credentials, or paid cloud services are required.
"""
import logging
from typing import Optional, List
from pydantic import BaseModel

logger = logging.getLogger(__name__)

class SpeechTranscriptionResult(BaseModel):
    status: str  # "success" | "error"
    text: str = ""
    language: str = "en"
    provider: str = "browser_native"
    is_mock: bool = False
    error_code: Optional[str] = None
    message: Optional[str] = None


class SpeechServiceInfo(BaseModel):
    status: str = "ok"
    provider: str = "browser_native"
    speech_to_text: str = "Web Speech API (SpeechRecognition / webkitSpeechRecognition)"
    text_to_speech: str = "SpeechSynthesis API (SpeechSynthesisUtterance)"
    supported_languages: List[str] = ["en", "te"]
    requires_credentials: bool = False
    notes: str = "Speech services are powered natively by the client browser."


def get_speech_service_info() -> SpeechServiceInfo:
    return SpeechServiceInfo()
