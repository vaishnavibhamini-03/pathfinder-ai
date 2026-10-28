import type { Language } from "@/translations";

export type TranscriptionResult = {
  status: "success" | "error";
  text: string;
  language: string;
  provider: string;
  is_mock: boolean;
  error_code?:
    | "missing_credentials"
    | "no_speech"
    | "unsupported_format"
    | "timeout"
    | "network_error"
    | "provider_failure";
  message?: string;
};

export type SpeechServiceStatus = {
  status: string;
  provider: string;
  is_configured: boolean;
  supported_languages: string[];
};

export type SpeechErrorCode =
  | "not_supported"
  | "permission_denied"
  | "no_speech"
  | "network_error"
  | "aborted"
  | "audio_capture"
  | "unknown";

export interface SpeechRecognitionCallbacks {
  onStart?: () => void;
  onInterimResult?: (transcript: string) => void;
  onFinalResult?: (transcript: string) => void;
  onError?: (errorCode: SpeechErrorCode, rawError?: string) => void;
  onEnd?: () => void;
}

export interface ISpeechRecognitionService {
  isSupported(): boolean;
  getLocale(language: Language): "en-IN" | "te-IN";
  start(language: Language, callbacks: SpeechRecognitionCallbacks): void;
  stop(): void;
  abort(): void;
}

/**
 * Browser-based Speech-to-Text implementation using the Web Speech API
 * (window.SpeechRecognition / window.webkitSpeechRecognition).
 * Configured for English (en-IN) and Telugu (te-IN).
 */
export class BrowserSpeechRecognitionService implements ISpeechRecognitionService {
  private recognition: any = null;
  private isListening: boolean = false;
  private finalTranscript: string = "";

  public isSupported(): boolean {
    if (typeof window === "undefined") return false;
    return !!(
      (window as unknown as { SpeechRecognition?: unknown }).SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: unknown }).webkitSpeechRecognition
    );
  }

  public getLocale(language: Language): "en-IN" | "te-IN" {
    return language === "te" ? "te-IN" : "en-IN";
  }

  public start(language: Language, callbacks: SpeechRecognitionCallbacks): void {
    if (!this.isSupported()) {
      callbacks.onError?.("not_supported", "Web Speech API is not supported in this browser.");
      return;
    }

    this.abort();

    const Win = window as unknown as {
      SpeechRecognition?: new () => any;
      webkitSpeechRecognition?: new () => any;
    };
    const SpeechRecognitionClass = Win.SpeechRecognition || Win.webkitSpeechRecognition;

    if (!SpeechRecognitionClass) {
      callbacks.onError?.("not_supported", "Web Speech API is not supported in this browser.");
      return;
    }

    try {
      this.recognition = new SpeechRecognitionClass();
      this.recognition.lang = this.getLocale(language);
      this.recognition.continuous = true;
      this.recognition.interimResults = true;
      this.recognition.maxAlternatives = 1;
      this.finalTranscript = "";
      this.isListening = true;

      this.recognition.onstart = () => {
        this.isListening = true;
        callbacks.onStart?.();
      };

      this.recognition.onresult = (event: any) => {
        let interimText = "";
        let newFinalText = "";

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          const item = event.results[i];
          const textChunk = item[0]?.transcript || "";
          if (item.isFinal) {
            newFinalText += textChunk;
          } else {
            interimText += textChunk;
          }
        }

        if (newFinalText) {
          this.finalTranscript = (this.finalTranscript ? this.finalTranscript + " " : "") + newFinalText.trim();
          callbacks.onFinalResult?.(this.finalTranscript);
        }

        callbacks.onInterimResult?.(interimText);
      };

      this.recognition.onerror = (event: any) => {
        const errType = event.error;
        let mappedCode: SpeechErrorCode = "unknown";

        if (errType === "not-allowed" || errType === "service-not-allowed") {
          mappedCode = "permission_denied";
        } else if (errType === "no-speech") {
          mappedCode = "no_speech";
        } else if (errType === "network") {
          mappedCode = "network_error";
        } else if (errType === "audio-capture") {
          mappedCode = "audio_capture";
        } else if (errType === "aborted") {
          mappedCode = "aborted";
        }

        callbacks.onError?.(mappedCode, errType);
      };

      this.recognition.onend = () => {
        this.isListening = false;
        callbacks.onEnd?.();
      };

      this.recognition.start();
    } catch (err: unknown) {
      this.isListening = false;
      const message = err instanceof Error ? err.message : String(err);
      callbacks.onError?.("unknown", message);
    }
  }

  public stop(): void {
    if (this.recognition && this.isListening) {
      try {
        this.recognition.stop();
      } catch {
        // ignore
      }
    }
    this.isListening = false;
  }

  public abort(): void {
    if (this.recognition) {
      try {
        this.recognition.abort();
      } catch {
        // ignore
      }
      this.recognition = null;
    }
    this.isListening = false;
  }
}

export const browserSpeechService = new BrowserSpeechRecognitionService();

export function getSpeechRecognitionService(): ISpeechRecognitionService {
  return browserSpeechService;
}

const API_URL =
  (import.meta.env as Record<string, string>)["VITE_API_URL"] ||
  "http://127.0.0.1:8000";

/**
 * Helper to convert Blob to Base64 safely.
 */
async function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const dataUrl = reader.result as string;
      const base64 = dataUrl.split(",")[1] || "";
      resolve(base64);
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

/**
 * Checks the status of the speech service and whether credentials are configured.
 */
export async function getSpeechServiceStatus(): Promise<SpeechServiceStatus> {
  try {
    const res = await fetch(`${API_URL}/api/speech/status`);
    if (!res.ok) {
      return {
        status: "error",
        provider: "unknown",
        is_configured: false,
        supported_languages: ["en", "te"],
      };
    }
    return await res.json();
  } catch {
    return {
      status: "error",
      provider: "unreachable",
      is_configured: false,
      supported_languages: ["en", "te"],
    };
  }
}

/**
 * Transcribes the given audio blob in the target language (English or Telugu).
 * The transcribed text is returned to be populated into an editable answer field.
 */
export async function transcribeAudio(
  audioBlob: Blob,
  language: Language
): Promise<TranscriptionResult> {
  try {
    const audio_base64 = await blobToBase64(audioBlob);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 25000);

    const response = await fetch(`${API_URL}/api/speech/transcribe`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        audio_base64,
        mime_type: audioBlob.type || "audio/webm",
        language,
      }),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      return {
        status: "error",
        text: "",
        language,
        provider: errorData.provider || "browser_native",
        is_mock: false,
        error_code: errorData.error_code || "provider_failure",
        message:
          errorData.message ||
          `Speech recognition failed with HTTP status ${response.status}`,
      };
    }

    const data: TranscriptionResult = await response.json();
    return data;
  } catch (err: unknown) {
    const errorObj = err as { name?: string; message?: string };
    if (errorObj.name === "AbortError") {
      return {
        status: "error",
        text: "",
        language,
        provider: "browser_native",
        is_mock: false,
        error_code: "timeout",
        message:
          "Transcription request timed out. Please try again or type your answer.",
      };
    }

    return {
      status: "error",
      text: "",
      language,
      provider: "browser_native",
      is_mock: false,
      error_code: "network_error",
      message:
        errorObj.message ||
        "Unable to connect to the speech service. Please ensure the backend is running.",
    };
  }
}
