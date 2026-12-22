/**
 * Wasla — SignConnect DZ: Backend AI Service Client
 * Connects frontend directly to FastAPI + PyTorch LSA Engine
 */

const HOST = typeof window !== 'undefined' && window.location.hostname ? window.location.hostname : '127.0.0.1';
export const BACKEND_URL = `http://${HOST}:8000`;

export interface TopCandidate {
  class_id: number;
  sign: string;
  confidence: number;
  label_ar: string;
  label_fr: string;
  gloss: string;
}

export interface AIPredictionResponse {
  sign_id: string;
  gloss: string;
  label_ar: string;
  label_fr: string;
  confidence: number;
  is_verified: boolean;
  top_predictions?: TopCandidate[];
}

export interface TextToSignResult {
  glosses: string[];
  animation_sequence: string[];
  estimated_duration_sec: number;
}

export interface HealthStatus {
  status: string;
  model_name: string;
  version: string;
  framework: string;
  dataset: string;
  device: string;
  is_model_loaded: boolean;
  supported_signs_count: number;
  test_accuracy: string;
  test_macro_f1: string;
  supported_classes: string[];
}

/**
 * Check backend connection and model readiness
 */
export async function checkBackendHealth(): Promise<HealthStatus | null> {
  try {
    const res = await fetch(`${BACKEND_URL}/health`, { method: 'GET' });
    if (!res.ok) return null;
    return await res.json();
  } catch (err) {
    console.warn('[Wasla API] Backend health check failed:', err);
    return null;
  }
}

/**
 * Send real recorded video blob to AI backend for recognition
 */
export async function predictVideoBlob(videoBlob: Blob, filename = 'gesture.webm'): Promise<AIPredictionResponse> {
  const formData = new FormData();
  formData.append('file', videoBlob, filename);

  const res = await fetch(`${BACKEND_URL}/api/predict-video`, {
    method: 'POST',
    body: formData
  });

  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(`AI Video inference failed (${res.status}): ${errorText}`);
  }

  return await res.json();
}

/**
 * Send 21 hand landmarks to backend
 */
export async function recognizeLandmarks(
  landmarks: Array<{ x: number; y: number; z: number }>,
  handedness = 'Right'
): Promise<AIPredictionResponse> {
  const res = await fetch(`${BACKEND_URL}/api/recognize-landmarks`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      landmarks,
      handedness,
      frame_timestamp_ms: Date.now()
    })
  });

  if (!res.ok) {
    throw new Error(`Landmark recognition failed with status ${res.status}`);
  }

  return await res.json();
}

export interface HandFramePayload {
  landmarks: Array<{ x: number; y: number; z: number }>;
  handedness: string;
}

/**
 * Send temporal sequence of multi-hand MediaPipe landmark frames to BiLSTM backend
 */
export async function recognizeLandmarkSequence(
  frames: Array<{ hands: HandFramePayload[] }>
): Promise<AIPredictionResponse> {
  const res = await fetch(`${BACKEND_URL}/api/recognize-sequence`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ frames })
  });

  if (!res.ok) {
    throw new Error(`Sequence recognition failed with status ${res.status}`);
  }

  return await res.json();
}

/**
 * Convert text into sequence of LSA glosses
 */
export async function translateTextToSign(text: string, sourceLang = 'ar'): Promise<TextToSignResult> {
  try {
    const res = await fetch(`${BACKEND_URL}/api/text-to-sign`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text,
        source_language: sourceLang
      })
    });

    if (res.ok) {
      return await res.json();
    }
  } catch (e) {
    console.warn('[Wasla API] text-to-sign backend fetch failed, using fallback mapper');
  }

  // Fallback if backend is temporarily disconnected
  return {
    glosses: ['WELCOME_GREETING'],
    animation_sequence: ['WELCOME_GREETING'],
    estimated_duration_sec: 2.0
  };
}
