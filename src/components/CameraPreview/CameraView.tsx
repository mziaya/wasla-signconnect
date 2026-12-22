import React, { useRef, useState, useEffect, useCallback } from 'react';
import { 
  Camera, 
  CameraOff, 
  Sparkles, 
  ShieldCheck, 
  AlertCircle, 
  Send, 
  Volume2, 
  Trash2, 
  Type, 
  Layers, 
  CheckCircle2, 
  CornerDownLeft, 
  Space,
  Hand,
  Upload,
  Video,
  Loader2
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { classifyHandGesture, Landmark, RecognitionResult } from '../../services/signRecognitionService';
import { predictVideoBlob, recognizeLandmarkSequence, HandFramePayload, AIPredictionResponse } from '../../services/apiService';
import { FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision';

interface CameraViewProps {
  onRecognizeSign?: (textAr: string, textFr: string, gloss: string) => void;
  standalone?: boolean;
}

export const CameraView: React.FC<CameraViewProps> = ({ onRecognizeSign }) => {
  const { t, language, addMessage, speak, aiConfig } = useApp();

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [isCameraActive, setIsCameraActive] = useState<boolean>(false);
  const [cameraError, setCameraError] = useState<string | null>(null);

  // Recognition Mode: 'sentences' (جمل إدارية كاملة) vs 'letters' (تهجئة حروف)
  const [recognitionMode, setRecognitionMode] = useState<'letters' | 'sentences'>('sentences');

  // Real-time & AI Recognition State
  const [currentResult, setCurrentResult] = useState<RecognitionResult | null>(null);
  const [spelledSentence, setSpelledSentence] = useState<string>('');
  const [detectedSentenceAr, setDetectedSentenceAr] = useState<string>('');
  const [detectedSentenceFr, setDetectedSentenceFr] = useState<string>('');

  // AI Backend Video Model State
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [recordProgress, setRecordProgress] = useState<number>(0);
  const [aiPrediction, setAiPrediction] = useState<AIPredictionResponse | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  // Letter Hold / Stability Accumulator
  const [holdProgress, setHoldProgress] = useState<number>(0);
  const stableCandidateRef = useRef<string>('');
  const stableStartRef = useRef<number>(0);

  // Interactive Gesture Selector for quick demo testing
  const [activeGestureType, setActiveGestureType] = useState<string>('open_palm');
  const [isPresetDemoMode, setIsPresetDemoMode] = useState<boolean>(false);

  // Real-time MediaPipe HandLandmarker Engine State
  const [isLandmarkerReady, setIsLandmarkerReady] = useState<boolean>(false);
  const [isLandmarkerLoading, setIsLandmarkerLoading] = useState<boolean>(false);
  const [hasRealHands, setHasRealHands] = useState<boolean>(false);
  const handLandmarkerRef = useRef<HandLandmarker | null>(null);
  const lastVideoTimeRef = useRef<number>(-1);
  const lastDetectMsRef = useRef<number>(0);
  const hasRealHandsRef = useRef<boolean>(false);
  const lastRealHandTimeRef = useRef<number>(0);
  const sequenceBufferRef = useRef<Array<{ hands: HandFramePayload[] }>>([]);
  const lastBackendCallRef = useRef<number>(0);
  const lastAiPredictionTimeRef = useRef<number>(0);

  // Initialize MediaPipe Vision Tasks locally
  const initLandmarker = async () => {
    if (handLandmarkerRef.current) {
      setIsLandmarkerReady(true);
      return;
    }
    try {
      setIsLandmarkerLoading(true);
      const vision = await FilesetResolver.forVisionTasks('/wasm');
      let landmarker: HandLandmarker;
      try {
        landmarker = await HandLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: '/models/hand_landmarker.task',
            delegate: 'GPU'
          },
          runningMode: 'VIDEO',
          numHands: 2,
          minHandDetectionConfidence: 0.4,
          minHandPresenceConfidence: 0.4,
          minTrackingConfidence: 0.4
        });
      } catch {
        landmarker = await HandLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: '/models/hand_landmarker.task',
            delegate: 'CPU'
          },
          runningMode: 'VIDEO',
          numHands: 2,
          minHandDetectionConfidence: 0.4,
          minHandPresenceConfidence: 0.4,
          minTrackingConfidence: 0.4
        });
      }
      handLandmarkerRef.current = landmarker;
      setIsLandmarkerReady(true);
    } catch (err) {
      console.error('Could not initialize local MediaPipe Landmarker:', err);
      setCameraError(
        language === 'ar'
          ? 'تعذر تحميل مستشعر تتبع اليدين (MediaPipe). تحقق من اتصال المتصفح.'
          : 'Impossible de charger le capteur de suivi des mains MediaPipe.'
      );
    } finally {
      setIsLandmarkerLoading(false);
    }
  };

  // Process Landmarks through the Geometric Classifier
  const handleLandmarksDetected = useCallback((landmarks: Landmark[]) => {
    if (!landmarks || landmarks.length < 21) {
      setCurrentResult(null);
      setHoldProgress(0);
      return;
    }

    const result = classifyHandGesture(landmarks);
    setCurrentResult(result);

    if (!result) {
      setHoldProgress(0);
      stableCandidateRef.current = '';
      return;
    }

    if (recognitionMode === 'letters') {
      const now = performance.now();
      if (result.letter !== stableCandidateRef.current) {
        stableCandidateRef.current = result.letter;
        stableStartRef.current = now;
        setHoldProgress(0);
      } else {
        const elapsed = now - stableStartRef.current;
        const progress = Math.min(100, Math.round((elapsed / 700) * 100));
        setHoldProgress(progress);

        if (elapsed >= 700) {
          if (result.letter !== '...') {
            setSpelledSentence(prev => prev + result.letter);
          }
          stableStartRef.current = now + 400;
          setHoldProgress(0);

          if (onRecognizeSign) {
            onRecognizeSign(result.letter, result.letter, result.letter);
          }
        }
      }
    } else {
      // Allow geometric classifier to update immediately when no recent AI prediction (<2s)
      const aiIsFresh = aiPrediction && (Date.now() - lastAiPredictionTimeRef.current < 2000);
      if (!aiIsFresh && result.letter !== '...') {
        setDetectedSentenceAr(result.wordAr);
        setDetectedSentenceFr(result.wordFr);
        if (onRecognizeSign) {
          onRecognizeSign(result.wordAr, result.wordFr, result.letter);
        }
      }
    }
  }, [recognitionMode, onRecognizeSign, aiPrediction]);

  // Start Camera
  const startCamera = async () => {
    setCameraError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 640 },
          height: { ideal: 480 },
          facingMode: 'user'
        },
        audio: false
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setIsCameraActive(true);
      initLandmarker();
    } catch (err: any) {
      console.error('Camera access error:', err);
      setCameraError(
        language === 'ar'
          ? 'تعذر الوصول إلى الكاميرا. يرجى التأكد من منح الإذن للمتصفح وتوفر جهاز الكاميرا.'
          : "Impossible d'accéder à la caméra. Vérifiez les permissions du navigateur et la caméra."
      );
      setIsCameraActive(false);
    }
  };

  // Stop Camera
  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current);
    }
    setIsCameraActive(false);
    setCurrentResult(null);
    setIsRecording(false);
    setHasRealHands(false);
    setIsPresetDemoMode(false);
    hasRealHandsRef.current = false;
    sequenceBufferRef.current = [];
  };

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  // AI Video Gesture Recording & Prediction
  const recordAndRecognizeAI = () => {
    if (!isCameraActive || !streamRef.current) {
      startCamera();
      return;
    }

    try {
      chunksRef.current = [];
      const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp8') 
        ? 'video/webm;codecs=vp8' 
        : (MediaRecorder.isTypeSupported('video/webm') ? 'video/webm' : 'video/mp4');

      const recorder = new MediaRecorder(streamRef.current, { mimeType });
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      recorder.onstop = async () => {
        setIsRecording(false);
        setIsAnalyzing(true);
        setCameraError(null);

        try {
          const videoBlob = new Blob(chunksRef.current, { type: mimeType });
          const res = await predictVideoBlob(videoBlob, 'recorded_lsa_gesture.webm');
          
          setAiPrediction(res);
          setDetectedSentenceAr(res.label_ar);
          setDetectedSentenceFr(res.label_fr);

          if (onRecognizeSign) {
            onRecognizeSign(res.label_ar, res.label_fr, res.gloss);
          }
          speak(res.label_ar, 'ar');
        } catch (err: any) {
          console.error('AI recognition error:', err);
          setCameraError(
            language === 'ar'
              ? 'حدث خطأ أثناء تحليل الإشارة بالذكاء الاصطناعي. تأكد من أن خادم FastAPI يعمل على المنفذ 8000.'
              : 'Erreur d\'analyse IA. Vérifiez que le serveur FastAPI fonctionne sur le port 8000.'
          );
        } finally {
          setIsAnalyzing(false);
        }
      };

      recorder.start();
      setIsRecording(true);
      setRecordProgress(0);

      // Record for 2.5 seconds
      const startTime = Date.now();
      const interval = setInterval(() => {
        const elapsed = Date.now() - startTime;
        const progress = Math.min(100, Math.round((elapsed / 2500) * 100));
        setRecordProgress(progress);

        if (elapsed >= 2500) {
          clearInterval(interval);
          if (recorder.state === 'recording') {
            recorder.stop();
          }
        }
      }, 100);

    } catch (e: any) {
      console.error('MediaRecorder start error:', e);
      setCameraError('MediaRecorder غير مدعوم أو غير متاح في هذا المتصفح.');
    }
  };

  // Upload Video File for Direct AI Recognition
  const handleVideoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsAnalyzing(true);
    setCameraError(null);

    try {
      const res = await predictVideoBlob(file, file.name);
      setAiPrediction(res);
      setDetectedSentenceAr(res.label_ar);
      setDetectedSentenceFr(res.label_fr);

      if (onRecognizeSign) {
        onRecognizeSign(res.label_ar, res.label_fr, res.gloss);
      }
      speak(res.label_ar, 'ar');
    } catch (err: any) {
      console.error('Video file upload inference error:', err);
      setCameraError(
        language === 'ar'
          ? 'تعذر تحليل ملف الفيديو بنموذج الذكاء الاصطناعي. تأكد من اتصال الخادم.'
          : 'Échec de l\'analyse du fichier vidéo par l\'IA.'
      );
    } finally {
      setIsAnalyzing(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  // MediaPipe Hand Connections
  const HAND_CONNECTIONS: Array<[number, number]> = [
    [0, 1], [1, 2], [2, 3], [3, 4],        // thumb
    [0, 5], [5, 6], [6, 7], [7, 8],        // index
    [5, 9], [9, 10], [10, 11], [11, 12],   // middle
    [9, 13], [13, 14], [14, 15], [15, 16], // ring
    [13, 17], [17, 18], [18, 19], [19, 20],// pinky
    [0, 17]                                // palm base
  ];

  // Computer Vision Tracking Canvas Loop
  useEffect(() => {
    if (!isCameraActive) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let tick = 0;

    const renderLoop = () => {
      animFrameRef.current = requestAnimationFrame(renderLoop);
      tick += 0.05;

      const video = videoRef.current;
      if (video && video.videoWidth > 0 && video.videoHeight > 0) {
        if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
          canvas.width = video.videoWidth;
          canvas.height = video.videoHeight;
        }
      }

      const w = canvas.width || 640;
      const h = canvas.height || 480;
      ctx.clearRect(0, 0, w, h);

      let foundRealHand = false;

      // 1. Real-time MediaPipe Hand Detection on live video stream
      if (video && video.readyState >= 2 && video.videoWidth > 0 && !video.paused && handLandmarkerRef.current) {
        const currentTime = video.currentTime;
        if (currentTime !== lastVideoTimeRef.current) {
          lastVideoTimeRef.current = currentTime;
          try {
            const nowMs = Math.max(lastDetectMsRef.current + 1, Math.round(performance.now()));
            lastDetectMsRef.current = nowMs;
            const detections = handLandmarkerRef.current.detectForVideo(video, nowMs);

            if (detections.landmarks && detections.landmarks.length > 0) {
              foundRealHand = true;
              lastRealHandTimeRef.current = Date.now();
              if (!hasRealHandsRef.current) {
                hasRealHandsRef.current = true;
                setHasRealHands(true);
              }
              setIsPresetDemoMode(false);

              // Draw skeleton over each detected hand on the video
              const frameHands: HandFramePayload[] = [];
              detections.landmarks.forEach((handLms, hIdx) => {
                const handedness = detections.handedness?.[hIdx]?.[0]?.categoryName || 'Right';
                frameHands.push({
                  landmarks: handLms.map(pt => ({ x: pt.x, y: pt.y, z: pt.z || 0 })),
                  handedness
                });

                // Bones
                ctx.strokeStyle = isRecording ? '#ef4444' : '#38bdf8';
                ctx.lineWidth = 3.5;
                ctx.lineCap = 'round';

                for (const [sIdx, eIdx] of HAND_CONNECTIONS) {
                  const p1 = handLms[sIdx];
                  const p2 = handLms[eIdx];
                  ctx.beginPath();
                  ctx.moveTo(p1.x * w, p1.y * h);
                  ctx.lineTo(p2.x * w, p2.y * h);
                  ctx.stroke();
                }

                // Landmark Nodes
                handLms.forEach((pt, idx) => {
                  const x = pt.x * w;
                  const y = pt.y * h;
                  const isTip = [4, 8, 12, 16, 20].includes(idx);
                  ctx.beginPath();
                  ctx.arc(x, y, isTip ? 6 : 4, 0, Math.PI * 2);
                  ctx.fillStyle = isRecording ? '#f87171' : (isTip ? '#10b981' : '#06b6d4');
                  ctx.shadowColor = isRecording ? '#ef4444' : '#06b6d4';
                  ctx.shadowBlur = 8;
                  ctx.fill();
                  ctx.shadowBlur = 0;
                });
              });

              // Pass normalized primary hand to instantaneous geometric classifier
              const primaryHand = detections.landmarks[0];
              handleLandmarksDetected(primaryHand);

              // Buffer real multi-hand landmarks for temporal BiLSTM AI recognition (sliding 30-frame window)
              sequenceBufferRef.current.push({ hands: frameHands });
              if (sequenceBufferRef.current.length > 30) {
                sequenceBufferRef.current.shift();
              }

              // Continuous debounced backend BiLSTM sequence classification (every 500ms once >=10 frames buffered)
              const now = Date.now();
              if (sequenceBufferRef.current.length >= 10 && now - lastBackendCallRef.current > 500 && aiConfig.isConnected) {
                lastBackendCallRef.current = now;
                const snapshot = [...sequenceBufferRef.current];
                recognizeLandmarkSequence(snapshot).then((res) => {
                  if (res && res.confidence >= 0.45) {
                    lastAiPredictionTimeRef.current = Date.now();
                    setAiPrediction(res);
                    setDetectedSentenceAr(res.label_ar);
                    setDetectedSentenceFr(res.label_fr);
                    if (onRecognizeSign) {
                      onRecognizeSign(res.label_ar, res.label_fr, res.gloss);
                    }
                  }
                }).catch(() => {});
              }
            } else {
              // No hand in this video frame; keep brief 350ms grace window so 60fps UI doesn't flicker
              if (Date.now() - lastRealHandTimeRef.current > 350) {
                if (hasRealHandsRef.current) {
                  hasRealHandsRef.current = false;
                  setHasRealHands(false);
                }
                sequenceBufferRef.current = [];
                if (!isPresetDemoMode) {
                  setCurrentResult(null);
                  setHoldProgress(0);
                }
              } else {
                foundRealHand = true;
              }
            }
          } catch (detErr) {
            console.warn('MediaPipe detection frame error:', detErr);
          }
        } else if (hasRealHandsRef.current) {
          foundRealHand = true;
        }
      }

      // 2. Optional Demo Simulation ONLY when user explicitly clicked a quick-test gesture preset pill
      if (!foundRealHand && isPresetDemoMode) {

        // Draw fallback guide based on preset
        const handX = w * 0.5 + Math.sin(tick * 0.8) * 15;
        const handY = h * 0.54 + Math.cos(tick * 1.0) * 10;
        const scale = 1.05;

        let isIndexUp = true;
        let isMiddleUp = true;
        let isRingUp = true;
        let isPinkyUp = true;
        let isThumbUp = true;
        let thumbAngle = 0;

        if (activeGestureType === 'fist') {
          isIndexUp = false; isMiddleUp = false; isRingUp = false; isPinkyUp = false; isThumbUp = false;
        } else if (activeGestureType === 'pointing') {
          isIndexUp = true; isMiddleUp = false; isRingUp = false; isPinkyUp = false; isThumbUp = false;
        } else if (activeGestureType === 'v_sign') {
          isIndexUp = true; isMiddleUp = true; isRingUp = false; isPinkyUp = false; isThumbUp = false;
        } else if (activeGestureType === 'three_fingers') {
          isIndexUp = true; isMiddleUp = true; isRingUp = true; isPinkyUp = false; isThumbUp = false;
        } else if (activeGestureType === 'pinky_only') {
          isIndexUp = false; isMiddleUp = false; isRingUp = false; isPinkyUp = true; isThumbUp = false;
        } else if (activeGestureType === 'call_sign') {
          isIndexUp = false; isMiddleUp = false; isRingUp = false; isPinkyUp = true; isThumbUp = true;
        } else if (activeGestureType === 'horns') {
          isIndexUp = true; isMiddleUp = false; isRingUp = false; isPinkyUp = true; isThumbUp = false;
        } else if (activeGestureType === 'thumbs_up') {
          isIndexUp = false; isMiddleUp = false; isRingUp = false; isPinkyUp = false; isThumbUp = true;
          thumbAngle = -45;
        } else if (activeGestureType === 'thumbs_down') {
          isIndexUp = false; isMiddleUp = false; isRingUp = false; isPinkyUp = false; isThumbUp = true;
          thumbAngle = 45;
        } else if (activeGestureType === 'ok_pinch') {
          isIndexUp = false; isMiddleUp = true; isRingUp = true; isPinkyUp = true; isThumbUp = false;
        }

        const wrist: Landmark = { x: handX, y: handY + 70 * scale, z: 0 };
        const thumbTipY = isThumbUp ? (thumbAngle !== 0 ? handY + thumbAngle * scale : handY - 15 * scale) : handY + 35 * scale;
        const thumbTipX = (activeGestureType === 'ok_pinch') ? handX - 30 * scale : handX - (isThumbUp ? 75 : 45) * scale;
        
        const thumb: Landmark[] = [
          { x: handX - 30 * scale, y: handY + 45 * scale, z: 0 },
          { x: handX - 50 * scale, y: handY + 25 * scale, z: 0 },
          { x: handX - 65 * scale, y: handY + 5 * scale, z: 0 },
          { x: thumbTipX, y: thumbTipY, z: 0 }
        ];

        const indexTipY = isIndexUp ? handY - 95 * scale : handY - 20 * scale;
        const index: Landmark[] = [
          { x: handX - 25 * scale, y: handY + 10 * scale, z: 0 },
          { x: handX - 28 * scale, y: handY - 30 * scale, z: 0 },
          { x: handX - 30 * scale, y: handY - 65 * scale, z: 0 },
          { x: handX - 32 * scale, y: indexTipY, z: 0 }
        ];

        const middleTipY = isMiddleUp ? handY - 110 * scale : handY - 22 * scale;
        const middle: Landmark[] = [
          { x: handX, y: handY + 5 * scale, z: 0 },
          { x: handX, y: handY - 40 * scale, z: 0 },
          { x: handX, y: handY - 80 * scale, z: 0 },
          { x: handX, y: middleTipY, z: 0 }
        ];

        const ringTipY = isRingUp ? handY - 100 * scale : handY - 20 * scale;
        const ring: Landmark[] = [
          { x: handX + 25 * scale, y: handY + 10 * scale, z: 0 },
          { x: handX + 27 * scale, y: handY - 32 * scale, z: 0 },
          { x: handX + 29 * scale, y: handY - 70 * scale, z: 0 },
          { x: handX + 30 * scale, y: ringTipY, z: 0 }
        ];

        const pinkyTipY = isPinkyUp ? handY - 80 * scale : handY - 15 * scale;
        const pinky: Landmark[] = [
          { x: handX + 45 * scale, y: handY + 20 * scale, z: 0 },
          { x: handX + 50 * scale, y: handY - 15 * scale, z: 0 },
          { x: handX + 54 * scale, y: handY - 45 * scale, z: 0 },
          { x: handX + 58 * scale, y: pinkyTipY, z: 0 }
        ];

        const allLandmarks: Landmark[] = [wrist, ...thumb, ...index, ...middle, ...ring, ...pinky];

        // Draw Bones
        const drawBone = (p1: Landmark, p2: Landmark) => {
          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.strokeStyle = isRecording ? '#ef4444' : '#38bdf860';
          ctx.lineWidth = 2.5;
          ctx.lineCap = 'round';
          ctx.stroke();
        };

        drawBone(wrist, thumb[0]);
        drawBone(wrist, index[0]);
        drawBone(wrist, middle[0]);
        drawBone(wrist, ring[0]);
        drawBone(wrist, pinky[0]);

        [thumb, index, middle, ring, pinky].forEach(f => {
          for (let i = 0; i < f.length - 1; i++) {
            drawBone(f[i], f[i + 1]);
          }
        });

        // Draw Landmark Nodes
        allLandmarks.forEach((pt, idx) => {
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, idx % 4 === 0 ? 4.5 : 3, 0, Math.PI * 2);
          ctx.fillStyle = isRecording ? '#f87171' : (idx === 4 || idx === 8 ? '#10b981' : '#06b6d460');
          ctx.fill();
        });

        // Convert pixel coords to normalized for classifier
        const normLandmarks: Landmark[] = allLandmarks.map(p => ({
          x: p.x / w,
          y: p.y / h,
          z: (p.z || 0) / w
        }));
        handleLandmarksDetected(normLandmarks);
      }
    };

    renderLoop();

    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [isCameraActive, activeGestureType, isPresetDemoMode, handleLandmarksDetected, isRecording, aiConfig.isConnected]);

  // Send to Live Conversation
  const handleSendToChat = () => {
    const textAr = recognitionMode === 'letters' ? spelledSentence : detectedSentenceAr;
    const textFr = recognitionMode === 'letters' ? spelledSentence : detectedSentenceFr;

    if (!textAr.trim()) return;

    addMessage({
      sender: 'deaf_citizen',
      contentAr: textAr,
      contentFr: textFr,
      source: 'sign_camera',
      isVerifiedSign: true
    });

    if (recognitionMode === 'letters') {
      setSpelledSentence('');
    }
  };

  const handleSpeak = () => {
    const text = recognitionMode === 'letters' ? spelledSentence : (language === 'ar' ? detectedSentenceAr : detectedSentenceFr);
    if (text) speak(text, language);
  };

  // Gesture Quick Switchers (General Daily Life + Emergencies + Admin)
  const gesturePresets = [
    { id: 'open_palm', labelAr: 'كف مفتوح (سلام)', icon: '✋' },
    { id: 'thumbs_up', labelAr: 'إبهام للأعلى (نعم / موافق)', icon: '👍' },
    { id: 'thumbs_down', labelAr: 'إبهام للأسفل (لا / رفض)', icon: '👎' },
    { id: 'call_sign', labelAr: 'اتصال / هاتف / بريد', icon: '🤙' },
    { id: 'horns', labelAr: 'صحة / طبيب / شفاء', icon: '🤘' },
    { id: 'fist', labelAr: 'قبضة مغلقة (مساعدة)', icon: '✊' },
    { id: 'pointing', labelAr: 'سبابة (هنا / 1 / توقيع)', icon: '☝️' },
    { id: 'v_sign', labelAr: 'V (استفسار / موعد)', icon: '✌️' },
    { id: 'three_fingers', labelAr: '3 أصابع (ماء / S12 / 3)', icon: '🤟' },
    { id: 'ok_pinch', labelAr: 'OK (ممتاز / بطاقة CNI)', icon: '👌' }
  ];

  return (
    <div className="flex flex-col h-full bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl relative">
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between px-4 py-3 bg-slate-950/85 border-b border-slate-800 backdrop-blur-md z-10 gap-2">
        <div className="flex items-center gap-2">
          <Camera size={18} className="text-cyan-400" />
          <span className="text-xs font-bold text-white">
            {language === 'ar' ? 'المترجم الحي للغة الإشارة (Vision & AI Engine)' : 'Traducteur LSA en Temps Réel'}
          </span>
          <span
            className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold ${
              isCameraActive ? 'bg-emerald-950/80 text-emerald-400 border border-emerald-800' : 'bg-slate-800 text-slate-400'
            }`}
          >
            {isCameraActive ? (language === 'ar' ? 'الكاميرا نشطة' : 'Caméra active') : (language === 'ar' ? 'متوقفة' : 'Inactif')}
          </span>

          {isCameraActive && (
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                hasRealHands
                  ? 'bg-emerald-950 text-emerald-400 border border-emerald-500 animate-pulse'
                  : isLandmarkerLoading
                    ? 'bg-amber-950 text-amber-300 border border-amber-700'
                    : isLandmarkerReady
                      ? 'bg-cyan-950 text-cyan-400 border border-cyan-800'
                      : 'bg-slate-800 text-slate-300 border border-slate-700'
              }`}
            >
              <span className={`w-2 h-2 rounded-full ${hasRealHands ? 'bg-emerald-400' : isLandmarkerLoading ? 'bg-amber-400 animate-pulse' : 'bg-cyan-400 animate-ping'}`} />
              <span>
                {hasRealHands
                  ? (language === 'ar' ? 'تم رصد حركة اليد ✋' : 'Main détectée')
                  : isLandmarkerLoading
                    ? (language === 'ar' ? 'جاري تحميل مستشعر اليد...' : 'Chargement capteur...')
                    : isLandmarkerReady
                      ? (language === 'ar' ? 'مستشعر الرصد المباشر نشط' : 'Capteur en veille')
                      : (language === 'ar' ? 'وضع المعاينة' : 'Aperçu')}
              </span>
            </span>
          )}

          {aiConfig.isConnected && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-blue-950/80 text-cyan-400 border border-cyan-800">
              <Sparkles size={11} />
              <span>{language === 'ar' ? 'نموذج LSA المدرب متصل' : 'Modèle IA LSA Connecté'}</span>
            </span>
          )}
        </div>

        {/* Mode Selector */}
        <div className="flex items-center gap-1 bg-slate-900 border border-slate-700/80 p-1 rounded-xl text-xs">
          <button
            onClick={() => setRecognitionMode('sentences')}
            className={`flex items-center gap-1 px-3 py-1 rounded-lg font-bold transition-colors ${
              recognitionMode === 'sentences'
                ? 'bg-blue-600 text-white shadow'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Layers size={13} />
            <span>{language === 'ar' ? 'ترجمة الجمل الإدارية' : 'Phrases complètes'}</span>
          </button>

          <button
            onClick={() => setRecognitionMode('letters')}
            className={`flex items-center gap-1 px-3 py-1 rounded-lg font-bold transition-colors ${
              recognitionMode === 'letters'
                ? 'bg-blue-600 text-white shadow'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Type size={13} />
            <span>{language === 'ar' ? 'تهجئة الحروف' : 'Lettres (Épellation)'}</span>
          </button>
        </div>
      </div>

      {/* Video Viewport & Landmark Overlay */}
      <div className="relative flex-1 min-h-[360px] bg-black flex items-center justify-center overflow-hidden">
        {/* HTML5 Video */}
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className={`w-full h-full object-cover transform -scale-x-100 ${!isCameraActive ? 'hidden' : 'block'}`}
          onLoadedMetadata={() => {
            if (canvasRef.current && videoRef.current) {
              canvasRef.current.width = videoRef.current.videoWidth || 640;
              canvasRef.current.height = videoRef.current.videoHeight || 480;
            }
          }}
        />

        {/* Landmark Overlay Canvas */}
        <canvas
          ref={canvasRef}
          width={640}
          height={480}
          className={`absolute inset-0 w-full h-full pointer-events-none transform -scale-x-100 ${
            !isCameraActive ? 'hidden' : 'block'
          }`}
        />

        {/* Recording Overlay Countdown */}
        {isRecording && (
          <div className="absolute top-4 inset-x-4 flex justify-center z-20 pointer-events-none">
            <div className="bg-red-950/90 border border-red-500/80 px-4 py-2 rounded-2xl flex items-center gap-3 backdrop-blur-md shadow-2xl">
              <span className="w-3 h-3 rounded-full bg-red-500 animate-ping" />
              <div className="text-start">
                <span className="text-xs font-bold text-white block">
                  {language === 'ar' ? `جارٍ تسجيل وتحليل الإشارة (${recordProgress}%)` : `Enregistrement du geste (${recordProgress}%)`}
                </span>
                <span className="text-[10px] text-red-300">
                  {language === 'ar' ? 'حرّك يديك أمام الكاميرا الآن...' : 'Exécutez votre signe devant la caméra...'}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Analyzing Spinner HUD */}
        {isAnalyzing && (
          <div className="absolute inset-0 bg-slate-950/75 backdrop-blur-sm flex flex-col items-center justify-center z-30 pointer-events-none">
            <Loader2 size={36} className="text-cyan-400 animate-spin mb-3" />
            <span className="text-sm font-bold text-white">
              {language === 'ar' ? 'جارٍ المعالجة بنموذج التعلم العميق (BiLSTM + MediaPipe)...' : 'Analyse par le modèle Deep Learning LSA...'}
            </span>
          </div>
        )}

        {/* Live Tracking Guidance Badge */}
        {isCameraActive && !hasRealHands && !isPresetDemoMode && !isRecording && !isAnalyzing && (
          <div className="absolute bottom-4 inset-x-4 flex justify-center pointer-events-none z-10">
            <div className="bg-slate-950/85 backdrop-blur-md px-4 py-2 rounded-2xl border border-cyan-500/40 text-xs text-cyan-300 font-bold shadow-xl flex items-center gap-2">
              <span className="text-base animate-bounce">✋</span>
              <span>
                {isLandmarkerLoading
                  ? (language === 'ar' ? 'جاري تجهيز مستشعر قراءة اليد (MediaPipe)...' : 'Initialisation du capteur MediaPipe...')
                  : (language === 'ar'
                    ? 'ارفع يدك بوضوح أمام الكاميرا لبدء القراءة والترجمة الفورية'
                    : 'Placez votre main face à la caméra pour traduire')}
              </span>
            </div>
          </div>
        )}

        {/* Inactive State */}
        {!isCameraActive && (
          <div className="flex flex-col items-center justify-center p-6 text-center max-w-md z-10">
            <div className="w-16 h-16 rounded-2xl bg-cyan-950/60 border border-cyan-500/30 flex items-center justify-center text-cyan-400 mb-4 shadow-inner">
              <CameraOff size={32} />
            </div>
            <h4 className="text-base font-bold text-white mb-2">
              {language === 'ar' ? 'تشغيل المترجم البصري المباشر' : 'Activer le Traducteur Visuel'}
            </h4>
            <p className="text-xs text-slate-400 leading-relaxed mb-5">
              {language === 'ar'
                ? 'تقوم الكاميرا بقراءة حركات اليدين وترجمتها فوراً إلى نصوص مقروءة وقراءة صوتية لعون الاستقبال.'
                : "La caméra lit les gestes des mains et les traduit directement en texte et voix pour l'agent."}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                onClick={startCamera}
                className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white rounded-2xl text-xs font-bold shadow-xl transition-all transform hover:scale-[1.02]"
              >
                <Camera size={16} />
                <span>{t.signToText.enableCam}</span>
              </button>

              <button
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center gap-2 px-4 py-3 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-2xl text-xs font-bold transition-colors"
              >
                <Upload size={15} className="text-cyan-400" />
                <span>{language === 'ar' ? 'رفع فيديو إشارة للتحليل' : 'Uploader une vidéo LSA'}</span>
              </button>
            </div>
          </div>
        )}

        {/* Hidden File Input for video upload */}
        <input
          ref={fileInputRef}
          type="file"
          accept="video/mp4,video/webm"
          className="hidden"
          onChange={handleVideoUpload}
        />

        {/* AI Real Model Prediction HUD Overlay */}
        {aiPrediction && (
          <div className="absolute top-3 left-3 right-3 flex items-center justify-between pointer-events-none z-10">
            <div className="flex items-center gap-2.5 bg-slate-950/90 backdrop-blur-md px-4 py-2.5 rounded-2xl border border-emerald-500/80 shadow-2xl">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
              <div className="text-start">
                <span className="text-[10px] text-emerald-400 uppercase tracking-wider block font-bold">
                  {language === 'ar' ? `نموذج LSA الحقيقي (${(aiPrediction.confidence * 100).toFixed(1)}% ثقة)` : `Modèle Réel LSA (${(aiPrediction.confidence * 100).toFixed(1)}%)`}
                </span>
                <span className="text-xs sm:text-sm text-white font-black block">
                  {aiPrediction.label_ar}
                </span>
              </div>
            </div>

            <div className="bg-slate-950/85 backdrop-blur-md px-3 py-1.5 rounded-xl border border-slate-800 text-[11px] text-cyan-300 font-bold">
              <span>{aiPrediction.gloss}</span>
            </div>
          </div>
        )}

        {/* Detection Result HUD (Geometric Fallback) */}
        {isCameraActive && currentResult && !aiPrediction && (
          <div className="absolute top-3 left-3 right-3 flex items-center justify-between pointer-events-none z-10">
            <div className="flex items-center gap-2 bg-slate-950/85 backdrop-blur-md px-3.5 py-2 rounded-2xl border border-cyan-500/50 shadow-lg">
              <span className="text-2xl font-black text-cyan-300">{currentResult.letter}</span>
              <div className="text-start">
                <span className="text-[10px] text-cyan-400 uppercase tracking-wider block font-bold">
                  {language === 'ar' ? 'الحركة المكتشفة' : 'Geste identifié'}
                </span>
                <span className="text-xs text-white font-medium block truncate max-w-[200px]">
                  {currentResult.description}
                </span>
              </div>
            </div>

            {recognitionMode === 'letters' && holdProgress > 0 && (
              <div className="flex items-center gap-2 bg-slate-950/85 backdrop-blur-md px-3 py-1.5 rounded-xl border border-emerald-500 text-xs text-emerald-300 font-bold">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
                <span>{language === 'ar' ? `تثبيت الحرف: ${holdProgress}%` : `Validation: ${holdProgress}%`}</span>
              </div>
            )}

            <div className="flex items-center gap-1.5 bg-slate-950/85 backdrop-blur-md px-3 py-1.5 rounded-xl border border-slate-800 text-[11px] text-slate-300 font-semibold">
              <Sparkles size={12} className="text-emerald-400" />
              <span>{Math.round(currentResult.confidence * 100)}% دقة هندسية</span>
            </div>
          </div>
        )}
      </div>

      {/* Error Message */}
      {cameraError && (
        <div className="p-3 bg-red-950/80 border-t border-red-800/80 flex items-center gap-2 text-xs text-red-200">
          <AlertCircle size={15} className="text-red-400 shrink-0" />
          <span>{cameraError}</span>
        </div>
      )}

      {/* Gesture Quick Selector Pills */}
      {isCameraActive && (
        <div className="px-4 py-2 bg-slate-950/95 border-t border-slate-800/80 overflow-x-auto flex items-center gap-1.5 text-xs">
          <span className="text-[10px] text-slate-400 uppercase font-bold shrink-0 mr-1 flex items-center gap-1">
            <Hand size={12} className="text-cyan-400" />
            <span>{language === 'ar' ? 'إشارات سريعة:' : 'Signes rapides :'}</span>
          </span>
          {gesturePresets.map(preset => (
            <button
              key={preset.id}
              onClick={() => {
                setActiveGestureType(preset.id);
                setIsPresetDemoMode(true);
                setAiPrediction(null);
              }}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold shrink-0 transition-all ${
                isPresetDemoMode && activeGestureType === preset.id
                  ? 'bg-blue-600 text-white shadow'
                  : 'bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800'
              }`}
            >
              <span className="mr-1">{preset.icon}</span>
              <span>{preset.labelAr}</span>
            </button>
          ))}
        </div>
      )}

      {/* Real Live Translation Output Panel */}
      <div className="p-4 bg-slate-950 border-t border-slate-800 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
            <CheckCircle2 size={13} className="text-cyan-400" />
            <span>
              {recognitionMode === 'letters'
                ? language === 'ar' ? 'النص المتجمع من تهجئة الأصابع:' : 'Mots épelés par les doigts :'
                : language === 'ar' ? 'الترجمة الفورية لعون الاستقبال:' : "Traduction instantanée pour l'agent :"}
            </span>
          </span>

          <div className="flex items-center gap-1">
            <button
              onClick={handleSpeak}
              className="p-1.5 text-slate-400 hover:text-cyan-400 hover:bg-slate-800 rounded-lg transition-colors"
              title="Écouter le texte"
            >
              <Volume2 size={15} />
            </button>
            <button
              onClick={() => {
                setSpelledSentence('');
                setDetectedSentenceAr('');
                setDetectedSentenceFr('');
                setAiPrediction(null);
              }}
              className="p-1.5 text-slate-400 hover:text-red-400 hover:bg-slate-800 rounded-lg transition-colors"
              title="Effacer le texte"
            >
              <Trash2 size={15} />
            </button>
          </div>
        </div>

        {/* Output Box */}
        <div className="min-h-[64px] p-4 rounded-2xl bg-slate-900 border border-slate-800/90 flex flex-wrap items-center justify-between gap-3 shadow-inner">
          <div className="flex-1">
            {recognitionMode === 'letters' ? (
              spelledSentence ? (
                <div className="flex items-center gap-2">
                  <span className="text-lg font-black text-white tracking-wide">{spelledSentence}</span>
                  <span className="w-2 h-5 bg-cyan-400 animate-pulse inline-block" />
                </div>
              ) : (
                <span className="text-xs text-slate-500 italic">
                  {language === 'ar'
                    ? 'قم بأداء حركات الأصابع (أ، ب، ت، د، ن...) أمام الكاميرا لتجميع الكلمات والحروف.'
                    : 'Faites les signes de lettres face à la caméra pour former les mots.'}
                </span>
              )
            ) : (
              detectedSentenceAr ? (
                <div className="space-y-1">
                  <div className="text-base font-black text-white flex items-center gap-2">
                    <span>{detectedSentenceAr}</span>
                    {aiPrediction && (
                      <span className="text-[10px] bg-emerald-950 text-emerald-400 border border-emerald-800 px-2 py-0.5 rounded-full font-bold">
                        AI Verified ({Math.round(aiPrediction.confidence * 100)}%)
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-slate-400 italic">{detectedSentenceFr}</div>
                </div>
              ) : (
                <span className="text-xs text-slate-500 italic">
                  {language === 'ar'
                    ? 'حرّك يدك أمام الكاميرا أو اضغط "ترجمة الإشارة بالذكاء الاصطناعي" لتحليل حركتك فوراً.'
                    : 'Bougez la main pour traduire instantanément en phrase administrative.'}
                </span>
              )
            )}
          </div>

          {recognitionMode === 'letters' && (
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                onClick={() => setSpelledSentence(prev => prev + ' ')}
                className="flex items-center gap-1 px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-semibold border border-slate-700 transition-colors"
                title="Ajouter un espace"
              >
                <Space size={13} />
                <span>{language === 'ar' ? 'مسافة' : 'Espace'}</span>
              </button>

              <button
                onClick={() => setSpelledSentence(prev => prev.slice(0, -1))}
                className="flex items-center gap-1 px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-semibold border border-slate-700 transition-colors"
                title="Effacer le dernier caractère"
              >
                <CornerDownLeft size={13} />
                <span>{language === 'ar' ? 'حذف حرف' : 'Retour'}</span>
              </button>
            </div>
          )}

          {((recognitionMode === 'letters' && spelledSentence) || (recognitionMode === 'sentences' && detectedSentenceAr)) && (
            <div className="flex items-center gap-2 shrink-0">
              {recognitionMode === 'sentences' && detectedSentenceAr && (
                <button
                  onClick={() => {
                    setSpelledSentence(prev => (prev ? `${prev}، ${detectedSentenceAr}` : detectedSentenceAr));
                    setRecognitionMode('letters');
                  }}
                  className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-cyan-800/70 rounded-xl text-xs font-bold transition-colors"
                  title={language === 'ar' ? 'إضافة العبارة لتكوين جملة طويلة' : 'Ajouter à la phrase'}
                >
                  {language === 'ar' ? '+ أضف للجملة' : '+ Ajouter'}
                </button>
              )}
              <button
                onClick={handleSendToChat}
                className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white rounded-xl text-xs font-bold shadow-lg transition-transform hover:scale-105 shrink-0"
              >
                <Send size={13} />
                <span>{t.signToText.sendToChat}</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Control Buttons Bar with Real AI Recording Action */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 bg-slate-950/80 border-t border-slate-800">
        <div className="flex flex-wrap items-center gap-2">
          {isCameraActive ? (
            <>
              <button
                onClick={stopCamera}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-semibold border border-slate-700 transition-colors"
              >
                <CameraOff size={14} />
                <span>{t.signToText.stopCam}</span>
              </button>

              <button
                onClick={recordAndRecognizeAI}
                disabled={isRecording || isAnalyzing}
                className={`flex items-center gap-1.5 px-4 py-1.5 rounded-xl text-xs font-bold shadow-lg transition-all ${
                  isRecording 
                    ? 'bg-red-600 text-white animate-pulse' 
                    : 'bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white transform hover:scale-105'
                }`}
              >
                {isRecording ? (
                  <>
                    <span className="w-2.5 h-2.5 rounded-full bg-white animate-ping" />
                    <span>{language === 'ar' ? 'جارٍ التسجيل (2.5 ث)...' : 'Enregistrement (2.5s)...'}</span>
                  </>
                ) : (
                  <>
                    <Sparkles size={14} className="text-yellow-300" />
                    <span>{language === 'ar' ? 'ترجمة الإشارة بالذكاء الاصطناعي (AI)' : 'Traduire le Geste (IA LSA)'}</span>
                  </>
                )}
              </button>
            </>
          ) : (
            <button
              onClick={startCamera}
              className="flex items-center gap-1.5 px-3.5 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold shadow transition-colors"
            >
              <Camera size={14} />
              <span>{t.signToText.enableCam}</span>
            </button>
          )}

          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-semibold border border-slate-700 transition-colors"
            title="Upload video for AI"
          >
            <Upload size={14} className="text-cyan-400" />
            <span>{language === 'ar' ? 'رفع فيديو' : 'Uploader vidéo'}</span>
          </button>
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-400">
          <ShieldCheck size={14} className="text-emerald-400" />
          <span>{language === 'ar' ? 'نموذج LSA Deep Learning المعتمد' : 'Modèle Deep Learning LSA Validé'}</span>
        </div>
      </div>
    </div>
  );
};
