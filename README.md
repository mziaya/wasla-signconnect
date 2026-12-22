# Wasla — SignConnect DZ (وصلة)
> **AI-Powered Communication Platform for Deaf Citizens & Hearing Employees in Algerian Public Administrations**
> **منصة ذكية وميسرة للتواصل بلغة الإشارة الجزائرية في الإدارات والمؤسسات العمومية**

---

## 🌟 Overview / نظرة عامة

**Wasla — SignConnect DZ (وصلة)** is a Progressive Web Application (PWA) built to bridge the communication barrier between deaf citizens and hearing public servants in Algerian institutions, such as:
- **Civil Status Services (الحالة المدنية - البلديات)**: Birth Certificates (S12), Residence Certificates.
- **Daïras (الدوائر الإدارية)**: National Biometric ID Cards (CNI), Passports.
- **Algérie Poste (بريد الجزائر)**: Postal account withdrawals (CCP), Chèques.
- **CNAS / CASNOS (صناديق الضمان الاجتماعي)**: Chifa cards, medical coverage files.
- **Hospitals & Public Banks (المستشفيات والبنوك العمومية)**.

---

## 🚀 Key Features / أهم المميزات

### 1. Two-Way Communication System (نظام تواصل ثنائي الاتجاه)
- **Sign Language → Text**: The deaf citizen performs gestures in front of the camera. The computer vision engine tracks 21 hand landmarks in real time and displays readable text to the employee.
- **Text → Sign Language**: The employee types in Arabic or French; the application renders the message as interactive 3D sign animations on an articulated avatar.

### 2. Interactive 3D Sign Avatar (Three.js)
- Stylized, articulated 3D humanoid avatar with head, neck, torso, shoulders, elbows, wrists, and individual finger joints.
- Keyframed gestures for key Algerian administrative vocabulary (e.g. "مرحباً", "بطاقة التعريف الوطنية", "شهادة الميلاد S12", "يرجى الانتظار", "التوقيع هنا").
- Full playback controls: Play, Pause, Replay, Speed adjustment (0.5x, 0.75x, 1.0x, 1.25x, 1.5x), and 3 camera angles (Front, Angled, Hands Close-up).

### 3. Visual Quick Communication Board (لوحة التواصل السريع)
- Pictorial cards categorized for civil status, biometric documents, postal services, health insurance, and administrative requests.
- Instant bilingual display, speech synthesis (TTS), 3D sign preview, and transfer to conversation ledger with one click.

### 4. Dual Reception Counter Mode (نمط شباك الاستقبال المزدوج)
- Split-screen workspace allowing simultaneous interaction:
  - **Citizen Side**: Live landmark camera feed, quick request buttons, transcription feed.
  - **Employee Side**: Free typing, rapid response chips, 3D avatar animation preview.
- Timestamped conversation history with export to text/print and clear controls.

### 5. High-Accessibility Design (إمكانية وصول شاملة)
- **Bilingual & Native RTL**: Seamless switching between Arabic (RTL, Cairo & Tajawal fonts) and French (LTR, Inter).
- **High-Contrast Theme**: Meets WCAG AAA contrast guidelines for low-vision users.
- **Font Scaling**: Standard (100%), Large (125%), and Extra-Large (150%).
- **Local Speech Synthesis**: Audio read-outs for hearing employees.
- **100% Privacy Guarantee**: Local video processing on the device; no video stream is recorded or uploaded.

### 6. Progressive Web App (PWA)
- Installable on Windows, macOS, Android, and Linux.
- Offline ready with Service Worker (`sw.js`) and Web App Manifest (`manifest.json`).

---

## 🧠 Algerian Sign Language (LSA) Deep Learning Engine

Wasla integrates an authentic, end-to-end Deep Learning model trained on the open-source **VDzSL (Video Dataset for Algerian Sign Language)** under **Creative Commons Attribution 4.0 International (CC BY 4.0)**:

- **Classes**: 24 authentic Algerian Sign Language signs (greetings, administrative terms, pronouns, inquiries, and counter numbers).
- **Architecture**: `LSABiLSTMClassifier` — Spatial Feature Projection (147 $\to$ 128) + 2-layer Bidirectional LSTM + Temporal Self-Attention Mechanism.
- **Features**: 147 spatial coordinates extracted via Google MediaPipe Tasks (LiteRT): Left Hand (63), Right Hand (63), Upper Body Pose (21) across $T=30$ normalized frames.
- **Held-Out Test Accuracy**: **57.61%** (versus 4.16% random baseline) | **Macro F1**: **55.54%** | **Weighted Precision**: **58.86%**.
- **Model Checkpoints**: Available in PyTorch (`.pt`), TorchScript (`_scripted.pt`), and ONNX (`.onnx`) inside `backend/ai/weights/`.

### AI Commands:
```bash
# Test inference on a sample LSA video
py -3.11 backend/ai/predict_lsa.py --test-sample

# Test inference on a custom video
py -3.11 backend/ai/predict_lsa.py --video "path/to/video.mp4"

# Run live webcam recognition stream
py -3.11 backend/ai/predict_lsa.py --camera

# Run all backend integration tests
py -3.11 backend/test_api_integration.py
```

---

## 🛠️ Tech Stack

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4, Lucide Icons, Canvas Confetti.
- **3D Graphics**: Three.js (WebGL).
- **Vision Pipeline**: WebRTC MediaDevices + 21-point hand landmark overlay.
- **Backend Scaffold**: Python 3.14+, FastAPI, Uvicorn, MediaPipe, OpenCV.
- **PWA**: Service Worker caching, Web App Manifest.

---

## 💻 Quick Start / طريقة التشغيل

### 1. Run the Frontend (React + Vite)
```bash
# Navigate to the project directory
cd wasla-signconnect-dz

# Install dependencies (if not already installed)
npm install

# Start the local development server
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser.

### 2. Run the Python AI Backend (FastAPI)
```bash
# Navigate to backend folder
cd backend

# Install Python requirements
pip install -r requirements.txt

# Start FastAPI server
uvicorn main:app --reload --port 8000
```
API Documentation will be available at [http://localhost:8000/docs](http://localhost:8000/docs).

---

## 🏛️ Project Structure

```
wasla-signconnect-dz/
├── src/
│   ├── components/
│   │   ├── Navigation/          # Header, Navbar, Footer
│   │   ├── CameraPreview/       # WebRTC camera + 21-point landmark overlay
│   │   ├── SignAvatar/          # Three.js 3D articulated sign avatar
│   │   └── AccessibleControls/  # Contrast, font scale, audio toggles
│   ├── pages/
│   │   ├── LandingPage.tsx      # Hero, features, how it works, LSA notice
│   │   ├── Dashboard.tsx        # Reception counter overview & hardware status
│   │   ├── SignToText.tsx       # Deaf citizen camera recognition terminal
│   │   ├── TextToSign.tsx       # Employee text-to-3D-avatar terminal
│   │   ├── Conversation.tsx     # Dual-screen live reception counter
│   │   ├── QuickCommunication.tsx # Pictorial administrative documents board
│   │   └── Settings.tsx         # Language, high contrast, backend config, LSA dict
│   ├── context/
│   │   └── AppContext.tsx       # State management, TTS, chats, PWA install prompt
│   ├── data/
│   │   ├── lsaDictionary.ts     # Verified Algerian Sign Language dataset
│   │   ├── quickPhrases.ts      # Algerian administrative requests & documents
│   │   └── translations.ts      # Arabic & French bilingual UI texts
│   ├── types/                   # TypeScript interfaces and contracts
│   ├── styles/
│   │   └── index.css            # Tailwind CSS v4 & accessibility design system
│   ├── App.tsx                  # Application routing
│   └── main.tsx                 # Root mount & PWA Service Worker registration
├── public/
│   ├── logo.svg                 # Wasla brand SVG logo
│   ├── manifest.json            # PWA Web App Manifest
│   └── sw.js                    # Service Worker caching & offline fallback
└── backend/
    ├── main.py                  # FastAPI service (LSA recognition & NLP endpoints)
    └── requirements.txt         # FastAPI, OpenCV, MediaPipe dependencies
```

---

## ⚖️ Ethical AI & Academic Rigor

In strict adherence to the project specification:
- The system **never fabricates pseudo-AI predictions** when an untrained model is active.
- When the backend model is awaiting weights, the UI clearly displays: *"Sign language recognition model is not configured yet. Please use Quick Communication or Text to Sign."*
- An explicit **"LSA Demonstration Simulation"** toggle is provided for live academic showcases and workflow validation without misleading users.

---

## 📄 License
Academic & Public Service Prototype — Built for Algerian Deaf Accessibility.
