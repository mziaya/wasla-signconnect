"""
Wasla — Algerian Sign Language (LSA) AI Backend Integration Tests
Tests all endpoints: Health, Dictionary, Landmark Recognition, Video Upload Prediction, and Text-to-Sign.
"""

import os
import sys
import glob

# Ensure current directory is in path
CURRENT_DIR = os.path.dirname(os.path.abspath(__file__))
if CURRENT_DIR not in sys.path:
    sys.path.insert(0, CURRENT_DIR)

from fastapi.testclient import TestClient
import main

client = TestClient(main.app)

def test_full_pipeline():
    print("="*60)
    print("RUNNING WASLA LSA BACKEND API INTEGRATION TESTS")
    print("="*60)

    # Trigger startup event to load model
    print("[1/5] Testing Model Initialization & Startup...")
    main.startup_event()
    assert main.engine is not None, "AI Engine failed to load!"
    print("  -> Engine loaded successfully with", len(main.engine.classes), "classes.")

    # 1. Test Health Endpoint
    print("\n[2/5] Testing GET /health...")
    resp = client.get("/health")
    assert resp.status_code == 200, f"Health check failed: {resp.text}"
    health = resp.json()
    print("  Status:", health["status"])
    print("  Model:", health["model_name"])
    print("  Classes Count:", health["supported_signs_count"])
    print("  Test Accuracy:", health["test_accuracy"])
    assert health["supported_signs_count"] == 24
    assert health["is_model_loaded"] is True

    # 2. Test Dictionary Endpoint
    print("\n[3/5] Testing GET /api/dictionary...")
    resp = client.get("/api/dictionary")
    assert resp.status_code == 200, f"Dictionary request failed: {resp.text}"
    data = resp.json()
    print(f"  Retrieved {len(data['signs'])} verified LSA dictionary entries.")
    assert len(data["signs"]) == 24
    sample_entry = data["signs"][0]
    print(f"  Sample Entry: {sample_entry['sign_name']} | {sample_entry['gloss']} | {sample_entry['label_ar']}")

    # 3. Test Landmark Recognition Endpoint
    print("\n[4/5] Testing POST /api/recognize-landmarks...")
    sample_landmarks = [{"x": 0.5 + i*0.01, "y": 0.5 - i*0.01, "z": 0.0} for i in range(21)]
    req_body = {
        "landmarks": sample_landmarks,
        "handedness": "Right",
        "frame_timestamp_ms": 1000
    }
    resp = client.post("/api/recognize-landmarks", json=req_body)
    assert resp.status_code == 200, f"Landmarks recognition failed: {resp.text}"
    pred = resp.json()
    print(f"  Recognized Sign ID: {pred['sign_id']}")
    print(f"  LSA Gloss:          {pred['gloss']}")
    print(f"  Arabic Label:       {pred['label_ar']}")
    print(f"  Confidence:         {pred['confidence']*100:.2f}%")
    print(f"  Top Candidates:     {len(pred['top_predictions'])} alternatives returned.")
    assert pred["is_verified"] is True
    assert len(pred["top_predictions"]) == 5

    # 4. Test Video Upload Prediction Endpoint
    print("\n[5/5] Testing POST /api/predict-video with real LSA MP4 video...")
    videos = glob.glob(os.path.join(CURRENT_DIR, "ai/data/dataset_videos/**/*.mp4"), recursive=True)
    if videos:
        test_vid = videos[0]
        print(f"  Uploading video: {os.path.basename(test_vid)} from {os.path.basename(os.path.dirname(test_vid))}")
        with open(test_vid, "rb") as f:
            resp = client.post(
                "/api/predict-video",
                files={"file": (os.path.basename(test_vid), f, "video/mp4")}
            )
        assert resp.status_code == 200, f"Video prediction failed: {resp.text}"
        vid_pred = resp.json()
        print(f"  -> Predicted Sign: {vid_pred['gloss']} ({vid_pred['label_ar']})")
        print(f"  -> Confidence:     {vid_pred['confidence']*100:.2f}%")
    else:
        print("  (No test video found, skipping file upload test)")

    # 5. Test Text-to-Sign
    print("\n[Bonus] Testing POST /api/text-to-sign...")
    resp = client.post("/api/text-to-sign", json={"text": "مرحبا بك من فضلك", "source_language": "ar"})
    assert resp.status_code == 200
    tts = resp.json()
    print(f"  Translated Gloss Sequence: {tts['glosses']}")

    print("\n" + "="*60)
    print("ALL 5 BACKEND INTEGRATION TESTS PASSED PERFECTLY!")
    print("="*60)

if __name__ == "__main__":
    test_full_pipeline()
