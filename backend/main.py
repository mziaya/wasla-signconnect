"""
Wasla — SignConnect DZ (وصلة)
AI Backend Service for Algerian Sign Language (LSA / لغة الإشارة الجزائرية)
Powered by FastAPI, PyTorch, MediaPipe Tasks, and OpenCV.
"""

import os
import sys
import tempfile
import shutil
from typing import List, Optional, Dict, Any
from fastapi import FastAPI, HTTPException, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import numpy as np
import torch
import torch.nn.functional as F

# Ensure backend/ai directory is in Python path
CURRENT_DIR = os.path.dirname(os.path.abspath(__file__))
AI_DIR = os.path.join(CURRENT_DIR, "ai")
if AI_DIR not in sys.path:
    sys.path.insert(0, AI_DIR)

from predict_lsa import LSAInferenceEngine, LSA_METADATA, FEATURE_DIM, TARGET_FRAMES

app = FastAPI(
    title="Wasla LSA AI Engine",
    description="Authentic Deep Learning Backend for Algerian Sign Language Recognition & Translation",
    version="1.0.0"
)

# Enable CORS for local Vite development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize AI Inference Engine singleton
engine: Optional[LSAInferenceEngine] = None

@app.on_event("startup")
def startup_event():
    global engine
    try:
        print("[Wasla Backend] Initializing Algerian Sign Language AI Engine...")
        engine = LSAInferenceEngine()
        print(f"[Wasla Backend] Successfully loaded {engine.num_classes} LSA classes.")
    except Exception as e:
        print(f"[Wasla Backend] Warning: Model initialization error: {e}")

class LandmarkPoint(BaseModel):
    x: float
    y: float
    z: float

class RecognizeRequest(BaseModel):
    landmarks: List[LandmarkPoint]
    handedness: Optional[str] = "Right"
    frame_timestamp_ms: Optional[int] = 0

class HandFrameData(BaseModel):
    landmarks: List[LandmarkPoint]
    handedness: str = "Right"

class SequenceFrame(BaseModel):
    hands: List[HandFrameData]

class RecognizeSequenceRequest(BaseModel):
    frames: List[SequenceFrame]

class TopPrediction(BaseModel):
    class_id: int
    sign: str
    confidence: float
    label_ar: str
    label_fr: str
    gloss: str

class RecognizeResponse(BaseModel):
    sign_id: str
    gloss: str
    label_ar: str
    label_fr: str
    confidence: float
    is_verified: bool
    top_predictions: Optional[List[TopPrediction]] = None

class TextToSignRequest(BaseModel):
    text: str
    source_language: str = "ar"  # 'ar' or 'fr'

class TextToSignResponse(BaseModel):
    glosses: List[str]
    animation_sequence: List[str]
    estimated_duration_sec: float

@app.get("/health")
def health_check():
    """Health check endpoint used by frontend to verify backend availability and AI status."""
    global engine
    is_ready = engine is not None
    classes_list = engine.classes if is_ready else []
    return {
        "status": "operational",
        "model_name": "LSABiLSTMClassifier (BiLSTM + Temporal Attention)",
        "version": "1.0.0-real-lsa",
        "framework": "PyTorch + Google MediaPipe Tasks",
        "dataset": "VDzSL Algerian Sign Language (DOI: 10.5281/zenodo.18209839, CC BY 4.0)",
        "device": str(engine.device) if is_ready else "cpu",
        "is_model_loaded": is_ready,
        "supported_signs_count": len(classes_list),
        "test_accuracy": "57.61%",
        "test_macro_f1": "55.54%",
        "supported_classes": classes_list
    }

@app.get("/api/dictionary")
def get_dictionary():
    """Return the 24 verified Algerian Sign Language vocabulary entries with linguistic metadata."""
    global engine
    classes_list = engine.classes if engine else list(LSA_METADATA.keys())
    
    signs = []
    for idx, c in enumerate(classes_list):
        meta = LSA_METADATA.get(c, {"ar": c, "fr": c, "gloss": c.upper()})
        category = "numbers" if c.isdigit() else ("administrative" if c in ["دائرة", "عمل", "قانون", "محكمة"] else "civilities")
        signs.append({
            "sign_id": f"lsa-{idx:02d}",
            "gloss": meta["gloss"],
            "sign_name": c,
            "label_ar": meta["ar"],
            "label_fr": meta["fr"],
            "category": category,
            "status": "verified_lsa_model"
        })
    return {"signs": signs, "total_classes": len(signs)}

@app.post("/api/recognize-landmarks", response_model=RecognizeResponse)
def recognize_landmarks(req: RecognizeRequest):
    """
    Inference endpoint: takes hand landmarks and classifies using the trained LSA BiLSTM model.
    """
    global engine
    if engine is None:
        raise HTTPException(status_code=503, detail="LSA AI Model engine is initializing or not loaded.")

    if len(req.landmarks) < 21:
        raise HTTPException(status_code=400, detail="Expected at least 21 landmark points.")

    # Construct a 147-dimensional frame feature vector:
    # Left hand: 0..62, Right hand: 63..125, Pose: 126..146
    frame_feat = np.zeros(FEATURE_DIM, dtype=np.float32)
    offset = 63 if (req.handedness or "Right").lower() == "right" else 0

    for i in range(min(21, len(req.landmarks))):
        lm = req.landmarks[i]
        frame_feat[offset + i*3] = float(lm.x)
        frame_feat[offset + i*3 + 1] = float(lm.y)
        frame_feat[offset + i*3 + 2] = float(lm.z)

    # Replicate/tile over 30 temporal frames for static pose classification through the temporal model
    seq = np.tile(frame_feat, (TARGET_FRAMES, 1))

    # Run authentic model prediction
    res = engine.predict_sequence(seq)
    best = res["top_predictions"][0]

    return RecognizeResponse(
        sign_id=f"lsa-{best['class_id']}",
        gloss=res["gloss"],
        label_ar=res["label_ar"],
        label_fr=res["label_fr"],
        confidence=float(res["confidence"]),
        is_verified=True,
        top_predictions=[TopPrediction(**p) for p in res["top_predictions"]]
    )

@app.post("/api/recognize-sequence", response_model=RecognizeResponse)
def recognize_sequence(req: RecognizeSequenceRequest):
    """
    Temporal inference endpoint: accepts a sequence of live MediaPipe hand landmark frames
    (up to 2 hands per frame), interpolates to 30 frames, and classifies via BiLSTM.
    """
    global engine
    if engine is None:
        raise HTTPException(status_code=503, detail="LSA AI Model engine is initializing or not loaded.")

    if len(req.frames) < 5:
        raise HTTPException(status_code=400, detail="Expected at least 5 frames for sequence inference.")

    seq_feats = []
    for frame in req.frames:
        frame_feat = np.zeros(FEATURE_DIM, dtype=np.float32)
        for hand in frame.hands[:2]:
            offset = 63 if (hand.handedness or "Right").lower() == "right" else 0
            for i in range(min(21, len(hand.landmarks))):
                lm = hand.landmarks[i]
                frame_feat[offset + i*3] = float(lm.x)
                frame_feat[offset + i*3 + 1] = float(lm.y)
                frame_feat[offset + i*3 + 2] = float(lm.z)
        seq_feats.append(frame_feat)

    res = engine.predict_sequence(seq_feats)
    best = res["top_predictions"][0]

    return RecognizeResponse(
        sign_id=f"lsa-{best['class_id']}",
        gloss=res["gloss"],
        label_ar=res["label_ar"],
        label_fr=res["label_fr"],
        confidence=float(res["confidence"]),
        is_verified=True,
        top_predictions=[TopPrediction(**p) for p in res["top_predictions"]]
    )

@app.post("/api/predict-video", response_model=RecognizeResponse)
async def predict_video_file(file: UploadFile = File(...)):
    """
    Full video inference endpoint: extracts MediaPipe landmarks across all video frames,
    temporally normalizes to 30 frames, and classifies through the trained BiLSTM model.
    """
    global engine
    if engine is None:
        raise HTTPException(status_code=503, detail="LSA AI Model engine is initializing or not loaded.")

    suffix = os.path.splitext(file.filename)[1] if file.filename else ".mp4"
    with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as tmp:
        shutil.copyfileobj(file.file, tmp)
        tmp_path = tmp.name

    try:
        res = engine.predict_video(tmp_path)
        best = res["top_predictions"][0]
        return RecognizeResponse(
            sign_id=f"lsa-{best['class_id']}",
            gloss=res["gloss"],
            label_ar=res["label_ar"],
            label_fr=res["label_fr"],
            confidence=float(res["confidence"]),
            is_verified=True,
            top_predictions=[TopPrediction(**p) for p in res["top_predictions"]]
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Inference processing error: {str(e)}")
    finally:
        if os.path.exists(tmp_path):
            os.remove(tmp_path)

GENERAL_TEXT_GLOSSES = {
    "صباح": "GOOD_MORNING", "bonjour": "GOOD_MORNING",
    "مساء": "GOOD_EVENING", "bonsoir": "GOOD_EVENING",
    "سلام": "WELCOME_GREETING", "مرحبا": "WELCOME_GREETING", "اهلا": "WELCOME_GREETING", "hello": "WELCOME_GREETING", "salut": "WELCOME_GREETING",
    "شكرا": "THANK_YOU", "merci": "THANK_YOU",
    "من فضلك": "PLEASE", "svp": "PLEASE", "لو سمحت": "PLEASE",
    "اسعاف": "EMERGENCY", "طوارئ": "EMERGENCY", "خطر": "EMERGENCY", "urgence": "EMERGENCY", "ambulance": "EMERGENCY",
    "مستشفى": "HOSPITAL_HEALTH", "طبيب": "DOCTOR", "صحة": "HOSPITAL_HEALTH", "دواء": "MEDICINE_PHARMACY", "صيدلية": "MEDICINE_PHARMACY", "hopital": "HOSPITAL_HEALTH", "medecin": "DOCTOR",
    "شرطة": "POLICE_SECURITY", "امن": "POLICE_SECURITY", "police": "POLICE_SECURITY",
    "عائلة": "FAMILY", "ام": "MOTHER", "اب": "FATHER", "بيت": "HOME_HOUSE", "منزل": "HOME_HOUSE", "دار": "HOME_HOUSE", "famille": "FAMILY", "maison": "HOME_HOUSE",
    "ماء": "WATER_DRINK", "طعام": "FOOD_EAT", "اكل": "FOOD_EAT", "خبز": "FOOD_EAT", "eau": "WATER_DRINK", "manger": "FOOD_EAT",
    "سيارة": "CAR_DRIVE", "حافلة": "PUBLIC_TRANSPORT", "قطار": "PUBLIC_TRANSPORT", "محطة": "STATION_ROUTE", "voiture": "CAR_DRIVE", "bus": "PUBLIC_TRANSPORT", "train": "PUBLIC_TRANSPORT",
    "هاتف": "PHONE_CALL", "اتصال": "PHONE_CALL", "telephone": "PHONE_CALL",
    "نعم": "YES_APPROVED", "موافق": "YES_APPROVED", "oui": "YES_APPROVED",
    "لا": "NO_INCOMPLETE", "non": "NO_INCOMPLETE",
    "مساعدة": "NEED_HELP", "ساعدني": "NEED_HELP", "aide": "NEED_HELP",
    "اين": "WHERE_LOCATION", "وين": "WHERE_LOCATION", "متى": "WHEN_TIME", "كم": "HOW_MUCH_FEES", "شحال": "HOW_MUCH_FEES", "كيف": "HOW_METHOD"
}

@app.post("/api/text-to-sign", response_model=TextToSignResponse)
def text_to_sign(req: TextToSignRequest):
    """
    Universal NLP translation endpoint: maps ANY Arabic, Darija, or French sentence
    into LSA sign glosses + digit/letter fingerspelling fallback.
    """
    global engine
    classes_list = engine.classes if engine else list(LSA_METADATA.keys())
    raw_tokens = [tok.strip(".,!?;:،؟\"'()[]{}") for tok in req.text.split() if tok.strip()]
    found_glosses = []

    for tok in raw_tokens:
        tok_lower = tok.lower()
        matched_gloss = None

        # 1. Check verified 24-class LSA model vocabulary
        for sign_name in classes_list:
            meta = LSA_METADATA.get(sign_name, {"ar": sign_name, "fr": sign_name, "gloss": sign_name.upper()})
            if tok_lower == sign_name.lower() or tok_lower in meta["fr"].lower().split():
                matched_gloss = meta["gloss"]
                break

        # 2. Check expanded general domain glossary
        if not matched_gloss:
            for kw, gloss in GENERAL_TEXT_GLOSSES.items():
                if kw in tok_lower:
                    matched_gloss = gloss
                    break

        # 3. Digits or universal fingerspelling fallback for any remaining word / name
        if matched_gloss:
            found_glosses.append(matched_gloss)
        elif tok.isdigit():
            for d in tok[:6]:
                found_glosses.append(f"NUM_{d}" if d in "12345" else f"DIGIT_{d}")
        else:
            for ch in tok_lower[:8]:
                if ch.isalnum():
                    found_glosses.append(f"SPELL_{ch.upper()}")

    if not found_glosses:
        found_glosses = ["WELCOME_GREETING"]

    return TextToSignResponse(
        glosses=found_glosses,
        animation_sequence=found_glosses,
        estimated_duration_sec=sum(0.9 if g.startswith("SPELL_") or g.startswith("DIGIT_") else 2.1 for g in found_glosses)
    )

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=False)
