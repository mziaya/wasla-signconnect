import os
import cv2
import json
import numpy as np
import time
import mediapipe as mp
from mediapipe.tasks import python
from mediapipe.tasks.python import vision

BASE_DIR = "C:/Users/aya/.gemini/antigravity/scratch/wasla-signconnect-dz/backend/ai"
VIDEOS_DIR = os.path.join(BASE_DIR, "data/dataset_videos")
PROCESSED_DIR = os.path.join(BASE_DIR, "data/processed")
HAND_MODEL_PATH = os.path.join(BASE_DIR, "models/hand_landmarker.task")
POSE_MODEL_PATH = os.path.join(BASE_DIR, "models/pose_landmarker.task")
os.makedirs(PROCESSED_DIR, exist_ok=True)

TARGET_FRAMES = 30  # Temporal sequence length (fixed 30 frames per sign gesture)
FEATURE_DIM = 147   # 63 (Left Hand) + 63 (Right Hand) + 21 (Upper Body Pose)

def interpolate_sequence(frames_features, target_len=TARGET_FRAMES):
    frames_features = np.array(frames_features, dtype=np.float32)
    n_frames = len(frames_features)
    if n_frames == 0:
        return np.zeros((target_len, FEATURE_DIM), dtype=np.float32)
    if n_frames == target_len:
        return frames_features

    x_original = np.linspace(0, 1, n_frames)
    x_target = np.linspace(0, 1, target_len)
    interpolated = np.zeros((target_len, FEATURE_DIM), dtype=np.float32)

    for feat_idx in range(FEATURE_DIM):
        interpolated[:, feat_idx] = np.interp(x_target, x_original, frames_features[:, feat_idx])

    return interpolated

def extract_features_from_video(video_path, hand_detector, pose_detector):
    cap = cv2.VideoCapture(video_path)
    if not cap.isOpened():
        return None

    frames_features = []
    prev_features = np.zeros(FEATURE_DIM, dtype=np.float32)

    while True:
        ret, frame = cap.read()
        if not ret or frame is None:
            break

        rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
        mp_image = mp.Image(image_format=mp.ImageFormat.SRGB, data=rgb)

        hand_result = hand_detector.detect(mp_image)
        pose_result = pose_detector.detect(mp_image)

        feat = np.zeros(FEATURE_DIM, dtype=np.float32)
        has_detection = False

        # 1. Hands (Left: 0..62, Right: 63..125)
        if hand_result.hand_landmarks:
            for h_idx, landmarks in enumerate(hand_result.hand_landmarks):
                # Check handedness if available
                handedness_label = "Right"
                if hand_result.handedness and h_idx < len(hand_result.handedness):
                    handedness_label = hand_result.handedness[h_idx][0].category_name

                offset = 63 if handedness_label == "Right" else 0
                has_detection = True
                for i, lm in enumerate(landmarks):
                    feat[offset + i*3] = lm.x
                    feat[offset + i*3 + 1] = lm.y
                    feat[offset + i*3 + 2] = lm.z

        # 2. Upper Body Pose (126..146: nose, shoulders, elbows, wrists)
        if pose_result.pose_landmarks:
            has_detection = True
            pose_lms = pose_result.pose_landmarks[0]
            key_indices = [0, 11, 12, 13, 14, 15, 16]
            for idx, ki in enumerate(key_indices):
                if ki < len(pose_lms):
                    feat[126 + idx*3] = pose_lms[ki].x
                    feat[126 + idx*3 + 1] = pose_lms[ki].y
                    feat[126 + idx*3 + 2] = pose_lms[ki].z

        if not has_detection and len(frames_features) > 0:
            feat = prev_features.copy()
        elif has_detection:
            prev_features = feat.copy()

        frames_features.append(feat)

    cap.release()

    if len(frames_features) < 4:
        return None

    return interpolate_sequence(frames_features, TARGET_FRAMES)

def main():
    print("Loading MediaPipe HandLandmarker and PoseLandmarker models...")
    hand_options = vision.HandLandmarkerOptions(
        base_options=python.BaseOptions(model_asset_path=HAND_MODEL_PATH),
        running_mode=vision.RunningMode.IMAGE,
        num_hands=2,
        min_hand_detection_confidence=0.35,
        min_hand_presence_confidence=0.35
    )
    pose_options = vision.PoseLandmarkerOptions(
        base_options=python.BaseOptions(model_asset_path=POSE_MODEL_PATH),
        running_mode=vision.RunningMode.IMAGE,
        min_pose_detection_confidence=0.35
    )

    hand_detector = vision.HandLandmarker.create_from_options(hand_options)
    pose_detector = vision.PoseLandmarker.create_from_options(pose_options)
    print("Models initialized successfully!")

    sign_classes = sorted([d for d in os.listdir(VIDEOS_DIR) if os.path.isdir(os.path.join(VIDEOS_DIR, d))])
    class_to_idx = {cls_name: i for i, cls_name in enumerate(sign_classes)}

    print(f"\nProcessing {len(sign_classes)} Algerian Sign Language classes:")
    for k, v in class_to_idx.items():
        print(f"  [{v:2d}] {k}")

    X_list = []
    y_list = []

    start_time = time.time()
    total_videos = 0

    for cls_name in sign_classes:
        cls_idx = class_to_idx[cls_name]
        cls_dir = os.path.join(VIDEOS_DIR, cls_name)
        vfiles = [f for f in os.listdir(cls_dir) if f.endswith(".mp4")]
        print(f"Extracting '{cls_name}' ({len(vfiles)} videos)...", flush=True)

        for vf in vfiles:
            vpath = os.path.join(cls_dir, vf)
            feats = extract_features_from_video(vpath, hand_detector, pose_detector)
            if feats is not None:
                X_list.append(feats)
                y_list.append(cls_idx)
                total_videos += 1

    hand_detector.close()
    pose_detector.close()

    X = np.array(X_list, dtype=np.float32)
    y = np.array(y_list, dtype=np.int64)

    elapsed = time.time() - start_time
    print(f"\nExtraction complete in {elapsed:.1f}s ({elapsed/total_videos:.2f}s per video)!")
    print(f"Total valid samples: {len(X)}")
    print(f"Feature matrix X: shape {X.shape} (N, {TARGET_FRAMES} frames, {FEATURE_DIM} features)")
    print(f"Label vector y:   shape {y.shape}")

    np.save(os.path.join(PROCESSED_DIR, "X.npy"), X)
    np.save(os.path.join(PROCESSED_DIR, "y.npy"), y)

    with open(os.path.join(PROCESSED_DIR, "classes.json"), "w", encoding="utf-8") as f:
        json.dump({
            "classes": sign_classes,
            "class_to_idx": class_to_idx,
            "idx_to_class": {str(v): k for k, v in class_to_idx.items()}
        }, f, ensure_ascii=False, indent=2)

    with open(os.path.join(PROCESSED_DIR, "metadata.json"), "w", encoding="utf-8") as f:
        json.dump({
            "source_dataset": "VDzSL (Video Dataset for Algerian Sign Language)",
            "license": "Creative Commons Attribution 4.0 International (CC-BY-4.0)",
            "doi": "10.5281/zenodo.18209839",
            "total_extracted": int(len(X)),
            "sequence_length": TARGET_FRAMES,
            "feature_dim": FEATURE_DIM,
            "classes": sign_classes,
            "classes_count": len(sign_classes),
            "timestamp": time.strftime("%Y-%m-%dT%H:%M:%SZ")
        }, f, ensure_ascii=False, indent=2)

    print("Saved X.npy, y.npy, classes.json, and metadata.json to", PROCESSED_DIR)

if __name__ == "__main__":
    main()
