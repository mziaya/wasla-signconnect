import os
import sys
import argparse
import json
import collections
import time
import cv2
import numpy as np
import torch
import torch.nn.functional as F

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, BASE_DIR)

from model_architecture import LSABiLSTMClassifier

HAND_MODEL_PATH = os.path.join(BASE_DIR, "models/hand_landmarker.task")
POSE_MODEL_PATH = os.path.join(BASE_DIR, "models/pose_landmarker.task")
WEIGHTS_PATH = os.path.join(BASE_DIR, "weights/lsa_bilstm_model.pt")
LABELS_PATH = os.path.join(BASE_DIR, "weights/classes_labels.json")

TARGET_FRAMES = 30
FEATURE_DIM = 147

# Algerian Administrative Translation Dictionary for recognized signs
LSA_METADATA = {
    "مرحبا": {"ar": "مرحباً بك في شباك الاستقبال", "fr": "Bienvenue à l'accueil", "gloss": "WELCOME_GREETING"},
    "شكرا": {"ar": "شكراً جزيلاً / يعطيك الصحة", "fr": "Merci beaucoup", "gloss": "THANK_YOU"},
    "من فضلك": {"ar": "من فضلك، أحتاج مساعدة", "fr": "S'il vous plaît", "gloss": "PLEASE"},
    "صباح": {"ar": "صباح الخير", "fr": "Bonjour", "gloss": "GOOD_MORNING"},
    "دائرة": {"ar": "مقر الدائرة الإدارية", "fr": "Siège de la Daïra", "gloss": "DAIRA_OFFICE"},
    "عمل": {"ar": "معاملة إدارية / ملف عمل", "fr": "Démarche administrative / Travail", "gloss": "ADMIN_WORK"},
    "قانون": {"ar": "النصوص القانونية والتنظيمية", "fr": "Loi et réglementation", "gloss": "LAW_REGULATION"},
    "محكمة": {"ar": "المحكمة والمصالح القضائية", "fr": "Tribunal / Justice", "gloss": "COURT_JUSTICE"},
    "نعم": {"ar": "نعم، الوثيقة جاهزة ومطابقة", "fr": "Oui, document conforme", "gloss": "YES_APPROVED"},
    "لا": {"ar": "لا، الملف غير مكتمل أو ناقص", "fr": "Non, dossier incomplet", "gloss": "NO_INCOMPLETE"},
    "لا أعلم": {"ar": "غير متأكد / استفسار إداري", "fr": "Je ne sais pas", "gloss": "UNKNOWN"},
    "جديد": {"ar": "إيداع ملف أو طلب جديد", "fr": "Nouveau dossier", "gloss": "NEW_REQUEST"},
    "اليوم": {"ar": "الموعد محدد اليوم", "fr": "Aujourd'hui", "gloss": "TODAY"},
    "أين": {"ar": "أين يقع الشباك المعني؟", "fr": "Où se trouve le guichet ?", "gloss": "WHERE_LOCATION"},
    "متى": {"ar": "متى يتم استلام الوثيقة؟", "fr": "Quand récupérer le document ?", "gloss": "WHEN_TIME"},
    "كم": {"ar": "كم قيمة الرسوم والطوابع؟", "fr": "Combien de taxes / frais ?", "gloss": "HOW_MUCH_FEES"},
    "كيف": {"ar": "كيف يتم ملء هذه الاستمارة؟", "fr": "Comment remplir le formulaire ?", "gloss": "HOW_METHOD"},
    "أنا": {"ar": "المواطن (أنا)", "fr": "Moi / Citoyen", "gloss": "ME_CITIZEN"},
    "أنت": {"ar": "عون الاستقبال (أنت)", "fr": "Vous / Agent", "gloss": "YOU_AGENT"},
    "1": {"ar": "رقم 1 / شباك رقم 1", "fr": "Numéro 1 / Guichet 1", "gloss": "NUM_1"},
    "2": {"ar": "رقم 2 / شباك رقم 2", "fr": "Numéro 2 / Guichet 2", "gloss": "NUM_2"},
    "3": {"ar": "رقم 3 / شباك رقم 3", "fr": "Numéro 3 / Guichet 3", "gloss": "NUM_3"},
    "4": {"ar": "رقم 4 / شباك رقم 4", "fr": "Numéro 4 / Guichet 4", "gloss": "NUM_4"},
    "5": {"ar": "رقم 5 / شباك رقم 5", "fr": "Numéro 5 / Guichet 5", "gloss": "NUM_5"}
}

class LSAInferenceEngine:
    def __init__(self, weights_path=WEIGHTS_PATH, labels_path=LABELS_PATH):
        self.device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
        print(f"Loading LSA AI Model from {weights_path} onto {self.device}...")

        with open(labels_path, "r", encoding="utf-8") as f:
            meta = json.load(f)
        self.classes = meta["classes"]
        self.num_classes = len(self.classes)

        ckpt = torch.load(weights_path, map_location=self.device)
        self.model = LSABiLSTMClassifier(
            input_dim=ckpt.get("input_dim", FEATURE_DIM),
            hidden_dim=ckpt.get("hidden_dim", 128),
            num_layers=ckpt.get("num_layers", 2),
            num_classes=self.num_classes
        ).to(self.device)

        self.model.load_state_dict(ckpt["model_state_dict"])
        self.model.eval()
        print(f"Model loaded successfully! Supported classes ({self.num_classes}): {', '.join(self.classes)}")

        # Initialize MediaPipe
        self._init_mediapipe()

    def _init_mediapipe(self):
        import mediapipe as mp
        from mediapipe.tasks import python
        from mediapipe.tasks.python import vision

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

        self.hand_detector = vision.HandLandmarker.create_from_options(hand_options)
        self.pose_detector = vision.PoseLandmarker.create_from_options(pose_options)

    def extract_frame_features(self, frame_bgr):
        import mediapipe as mp
        rgb = cv2.cvtColor(frame_bgr, cv2.COLOR_BGR2RGB)
        mp_image = mp.Image(image_format=mp.ImageFormat.SRGB, data=rgb)

        hand_result = self.hand_detector.detect(mp_image)
        pose_result = self.pose_detector.detect(mp_image)

        feat = np.zeros(FEATURE_DIM, dtype=np.float32)

        # 1. Hands (Left 0..62, Right 63..125)
        if hand_result.hand_landmarks:
            for h_idx, landmarks in enumerate(hand_result.hand_landmarks):
                handedness_label = "Right"
                if hand_result.handedness and h_idx < len(hand_result.handedness):
                    handedness_label = hand_result.handedness[h_idx][0].category_name

                offset = 63 if handedness_label == "Right" else 0
                for i, lm in enumerate(landmarks):
                    feat[offset + i*3] = lm.x
                    feat[offset + i*3 + 1] = lm.y
                    feat[offset + i*3 + 2] = lm.z

        # 2. Upper body pose (126..146)
        if pose_result.pose_landmarks:
            pose_lms = pose_result.pose_landmarks[0]
            key_indices = [0, 11, 12, 13, 14, 15, 16]
            for idx, ki in enumerate(key_indices):
                if ki < len(pose_lms):
                    feat[126 + idx*3] = pose_lms[ki].x
                    feat[126 + idx*3 + 1] = pose_lms[ki].y
                    feat[126 + idx*3 + 2] = pose_lms[ki].z

        return feat

    def interpolate_sequence(self, sequence):
        seq = np.array(sequence, dtype=np.float32)
        if len(seq) == TARGET_FRAMES:
            return seq
        x_orig = np.linspace(0, 1, len(seq))
        x_target = np.linspace(0, 1, TARGET_FRAMES)
        res = np.zeros((TARGET_FRAMES, FEATURE_DIM), dtype=np.float32)
        for i in range(FEATURE_DIM):
            res[:, i] = np.interp(x_target, x_orig, seq[:, i])
        return res

    def predict_sequence(self, sequence_array):
        """
        Takes (30, 147) numpy array and returns prediction dictionary.
        """
        if len(sequence_array) != TARGET_FRAMES:
            sequence_array = self.interpolate_sequence(sequence_array)

        tensor = torch.tensor(sequence_array, dtype=torch.float32).unsqueeze(0).to(self.device)
        with torch.no_grad():
            logits, attn = self.model(tensor)
            probs = F.softmax(logits, dim=1).cpu().numpy()[0]

        top_indices = np.argsort(probs)[::-1][:5]
        top_preds = []
        for idx in top_indices:
            name = self.classes[idx]
            meta = LSA_METADATA.get(name, {"ar": name, "fr": name, "gloss": name.upper()})
            top_preds.append({
                "class_id": int(idx),
                "sign": name,
                "confidence": float(probs[idx]),
                "label_ar": meta["ar"],
                "label_fr": meta["fr"],
                "gloss": meta["gloss"]
            })

        best = top_preds[0]
        return {
            "predicted_sign": best["sign"],
            "confidence": best["confidence"],
            "label_ar": best["label_ar"],
            "label_fr": best["label_fr"],
            "gloss": best["gloss"],
            "top_predictions": top_preds
        }

    def predict_video(self, video_path):
        cap = cv2.VideoCapture(video_path)
        if not cap.isOpened():
            raise FileNotFoundError(f"Cannot open video {video_path}")

        frames_feats = []
        while True:
            ret, frame = cap.read()
            if not ret or frame is None:
                break
            feat = self.extract_frame_features(frame)
            frames_feats.append(feat)
        cap.release()

        if len(frames_feats) < 5:
            raise ValueError(f"Video is too short ({len(frames_feats)} frames).")

        return self.predict_sequence(frames_feats)

    def predict_camera_stream(self, camera_index=0, max_frames=None):
        """
        Live camera stream inference using a sliding temporal window of 30 frames.
        """
        print(f"\n[Wasla LSA] Starting Live Camera Stream on Device #{camera_index}...")
        cap = cv2.VideoCapture(camera_index)
        if not cap.isOpened():
            print(f"[Error] Cannot open camera #{camera_index}. Please check device permissions.")
            return

        buffer = collections.deque(maxlen=TARGET_FRAMES)
        current_prediction = None
        frame_counter = 0

        print("[Wasla LSA] Camera active. Press 'q' or 'ESC' in the window to stop.")

        try:
            while True:
                ret, frame = cap.read()
                if not ret or frame is None:
                    break

                frame = cv2.flip(frame, 1)  # Mirror preview
                feat = self.extract_frame_features(frame)
                buffer.append(feat)
                frame_counter += 1

                # Predict every 6 frames once we have at least 15 frames
                if len(buffer) >= 15 and frame_counter % 6 == 0:
                    current_prediction = self.predict_sequence(list(buffer))

                # Overlay UI Information on Camera Feed
                h, w = frame.shape[:2]
                cv2.rectangle(frame, (0, 0), (w, 85), (20, 20, 25), -1)

                if current_prediction:
                    sign = current_prediction["predicted_sign"]
                    conf = current_prediction["confidence"] * 100
                    gloss = current_prediction["gloss"]
                    text_disp = f"LSA: {gloss} ({conf:.1f}%)"
                    color = (0, 230, 100) if conf > 50 else (0, 180, 255)
                    cv2.putText(frame, text_disp, (20, 35), cv2.FONT_HERSHEY_SIMPLEX, 0.9, color, 2)
                    cv2.putText(frame, f"Sign: {sign}", (20, 70), cv2.FONT_HERSHEY_SIMPLEX, 0.7, (240, 240, 240), 2)
                else:
                    cv2.putText(frame, "Wasla AI: Buffering gesture frames...", (20, 45), cv2.FONT_HERSHEY_SIMPLEX, 0.8, (200, 200, 200), 2)

                try:
                    cv2.imshow("Wasla - Algerian Sign Language AI (LSA)", frame)
                    key = cv2.waitKey(1) & 0xFF
                    if key in [ord('q'), 27]:
                        break
                except Exception:
                    # Non-GUI / headless environment
                    if frame_counter % 30 == 0 and current_prediction:
                        print(f"[Frame {frame_counter}] Recognized: {current_prediction['predicted_sign']} ({current_prediction['confidence']*100:.1f}%)")

                if max_frames and frame_counter >= max_frames:
                    break

        finally:
            cap.release()
            try:
                cv2.destroyAllWindows()
            except:
                pass
            print("[Wasla LSA] Camera session closed.")

    def close(self):
        try:
            self.hand_detector.close()
            self.pose_detector.close()
        except:
            pass

def main():
    parser = argparse.ArgumentParser(description="Wasla LSA Inference - Algerian Sign Language Predictor")
    parser.add_argument("--video", type=str, help="Path to video file (.mp4)")
    parser.add_argument("--camera", type=int, nargs="?", const=0, help="Run live camera stream inference (default index 0)")
    parser.add_argument("--test-sample", action="store_true", help="Run prediction on a sample test video")
    args = parser.parse_args()

    engine = LSAInferenceEngine()

    if args.camera is not None:
        engine.predict_camera_stream(camera_index=args.camera)
        engine.close()
        return

    video_to_test = args.video
    if args.test_sample or not video_to_test:
        sample_dir = os.path.join(BASE_DIR, "data/dataset_videos/مرحبا")
        if os.path.exists(sample_dir) and os.listdir(sample_dir):
            video_to_test = os.path.join(sample_dir, os.listdir(sample_dir)[0])
        else:
            print("No sample video found. Specify --video <path>.")
            return

    print(f"\nAnalyzing Video: {video_to_test}...")
    res = engine.predict_video(video_to_test)

    print("\n" + "="*50)
    print("ALGERIAN SIGN LANGUAGE RECOGNITION RESULT")
    print("="*50)
    print(f"Recognized Sign:  {res['predicted_sign']} (Confidence: {res['confidence']*100:.2f}%)")
    print(f"Arabic Meaning:   {res['label_ar']}")
    print(f"French Meaning:   {res['label_fr']}")
    print(f"LSA Gloss:        {res['gloss']}")
    print("\nTop 5 Candidates:")
    for i, c in enumerate(res['top_predictions'], 1):
        print(f"  {i}. {c['sign']:10s} | {c['confidence']*100:5.2f}% | {c['label_ar']}")
    print("="*50)

    # Save output json
    out_json = os.path.join(BASE_DIR, "evaluation/last_prediction.json")
    with open(out_json, "w", encoding="utf-8") as f:
        json.dump(res, f, ensure_ascii=False, indent=2)
    print(f"Saved prediction result to {out_json}")

    engine.close()

if __name__ == "__main__":
    main()
