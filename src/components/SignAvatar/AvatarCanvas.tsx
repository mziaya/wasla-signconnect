import React, { useEffect, useRef, useState, useMemo } from 'react';
import * as THREE from 'three';
import { Play, RotateCcw, Eye, ZoomIn, CheckCircle2, Volume2, Bot } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  translateSentenceToSignSequence,
  type SignStep
} from '../../services/universalSignTranslator';

interface AvatarCanvasProps {
  currentText?: string;
  signGloss?: string;
  autoPlay?: boolean;
}

export type MotionPattern = 
  | 'hand_to_chest' 
  | 'card_swipe' 
  | 'two_hands_open' 
  | 'pointing' 
  | 'circular_hands' 
  | 'finger_wave' 
  | 'thumbs_up' 
  | 'thumbs_down'
  | 'rub_money'
  | 'tap_wrist'
  | 'shrug_unknown'
  | 'fist_strike'
  | 'balance_scales'
  | 'sweep_outward'
  | 'sun_rising'
  | 'hands_pleading'
  | 'pointing_self'
  | 'open_hand_agent'
  | 'heart_touch'
  | 'eat_drink'
  | 'sleep_rest'
  | 'phone_call'
  | 'drive_steer'
  | 'roof_home'
  | 'write_sign'
  | 'wave_bye'
  | 'question_tilt'
  | 'num_1'
  | 'num_2'
  | 'num_3'
  | 'num_4'
  | 'num_5'
  | 'fs_fist'
  | 'fs_open'
  | 'fs_point'
  | 'fs_two'
  | 'fs_three'
  | 'fs_pinch'
  | 'fs_hook'
  | 'fs_pinky'
  | 'fs_l_shape'
  | 'fs_horns'
  | 'fs_call';

export const AvatarCanvas: React.FC<AvatarCanvasProps> = ({
  currentText = '',
  signGloss = ''
}) => {
  const { t, language, speak } = useApp();
  const mountRef = useRef<HTMLDivElement>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1.0);
  const [cameraView, setCameraView] = useState<'front' | 'angled' | 'hands'>('front');

  // Animation Step state for UI
  const [activeStepIndex, setActiveStepIndex] = useState<number>(0);
  const activeIndexRef = useRef<number>(0);

  // References for animation loop
  const animFrameId = useRef<number | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);

  // Joints references
  const jointsRef = useRef<{
    neck?: THREE.Group;
    head?: THREE.Group;
    leftShoulder?: THREE.Group;
    leftElbow?: THREE.Group;
    leftWrist?: THREE.Group;
    rightShoulder?: THREE.Group;
    rightElbow?: THREE.Group;
    rightWrist?: THREE.Group;
    rightFingers?: THREE.Mesh[];
    leftFingers?: THREE.Mesh[];
    rightThumb?: THREE.Mesh;
    leftThumb?: THREE.Mesh;
  }>({});

  const animationTimeRef = useRef<number>(0);
  const stepTimeRef = useRef<number>(0);
  const isPlayingRef = useRef<boolean>(true);
  const speedRef = useRef<number>(1.0);

  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    speedRef.current = playbackSpeed;
  }, [playbackSpeed]);

  // Universal Open-Domain Sign Language Decomposition (Daily Life, Health, Travel, Names + Admin)
  const signSequence: SignStep[] = useMemo(() => {
    return translateSentenceToSignSequence(currentText || signGloss || '', {
      enableFingerspelling: true,
      maxFingerspelledChars: 28
    });
  }, [currentText, signGloss]);

  const [overrideSequence, setOverrideSequence] = useState<SignStep[] | null>(null);

  useEffect(() => {
    setOverrideSequence(null);
  }, [currentText, signGloss]);

  const effectiveSequence = overrideSequence || signSequence;

  // Keep a Ref to effectiveSequence so the animation loop always sees the latest value
  const sequenceRef = useRef<SignStep[]>(effectiveSequence);
  useEffect(() => {
    sequenceRef.current = effectiveSequence;
    activeIndexRef.current = 0;
    setActiveStepIndex(0);
    stepTimeRef.current = 0;
  }, [effectiveSequence]);

  // Three.js Scene Setup
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;
    const width = container.clientWidth || 500;
    const height = container.clientHeight || 360;

    // Clear any previous canvas element to prevent double mounting in dev mode
    while (container.firstChild) {
      container.removeChild(container.firstChild);
    }

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0a1122);
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 1.18, 2.35);
    camera.lookAt(0, 1.08, 0);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    rendererRef.current = renderer;
    container.appendChild(renderer.domElement);

    // Studio Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.2);
    scene.add(ambientLight);

    const dirLight1 = new THREE.DirectionalLight(0x38bdf8, 2.2);
    dirLight1.position.set(2, 4, 3);
    scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(0x818cf8, 1.5);
    dirLight2.position.set(-2, 2, -2);
    scene.add(dirLight2);

    const pointLight = new THREE.PointLight(0x06b6d4, 2.2, 10);
    pointLight.position.set(0, 2, -1.2);
    scene.add(pointLight);

    // Avatar Root Group - framed so hands at chest are in upper viewport
    const avatarGroup = new THREE.Group();
    avatarGroup.position.set(0, 0.06, 0);
    scene.add(avatarGroup);

    // Materials
    const skinMat = new THREE.MeshStandardMaterial({
      color: 0xf3c09f,
      roughness: 0.45,
      metalness: 0.08
    });

    const uniformMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.6,
      metalness: 0.15
    });

    const hairMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      roughness: 0.9
    });

    // Torso
    const torsoGeo = new THREE.CylinderGeometry(0.32, 0.26, 0.72, 20);
    const torso = new THREE.Mesh(torsoGeo, uniformMat);
    torso.position.y = 0.74;
    avatarGroup.add(torso);

    // Wasla Badge
    const badgeGeo = new THREE.BoxGeometry(0.12, 0.07, 0.02);
    const badgeMat = new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.3 });
    const badge = new THREE.Mesh(badgeGeo, badgeMat);
    badge.position.set(0.13, 0.88, 0.28);
    badge.rotation.y = 0.25;
    avatarGroup.add(badge);

    // Neck & Head
    const neckGroup = new THREE.Group();
    neckGroup.position.set(0, 1.12, 0);
    avatarGroup.add(neckGroup);
    jointsRef.current.neck = neckGroup;

    const neckGeo = new THREE.CylinderGeometry(0.085, 0.095, 0.15, 16);
    const neckMesh = new THREE.Mesh(neckGeo, skinMat);
    neckGroup.add(neckMesh);

    const headGroup = new THREE.Group();
    headGroup.position.set(0, 0.18, 0);
    neckGroup.add(headGroup);
    jointsRef.current.head = headGroup;

    const headGeo = new THREE.SphereGeometry(0.185, 28, 28);
    headGeo.scale(1, 1.16, 1.05);
    const headMesh = new THREE.Mesh(headGeo, skinMat);
    headGroup.add(headMesh);

    // Hair
    const hairGeo = new THREE.SphereGeometry(0.195, 24, 24);
    hairGeo.scale(1, 0.8, 1.1);
    const hairMesh = new THREE.Mesh(hairGeo, hairMat);
    hairMesh.position.set(0, 0.08, -0.02);
    headGroup.add(hairMesh);

    // Left Arm Setup
    const leftShoulderGroup = new THREE.Group();
    leftShoulderGroup.position.set(-0.35, 1.05, 0);
    avatarGroup.add(leftShoulderGroup);
    jointsRef.current.leftShoulder = leftShoulderGroup;

    const leftUpperArmGeo = new THREE.CylinderGeometry(0.065, 0.055, 0.32, 16);
    const leftUpperArm = new THREE.Mesh(leftUpperArmGeo, uniformMat);
    leftUpperArm.position.y = -0.16;
    leftShoulderGroup.add(leftUpperArm);

    const leftElbowGroup = new THREE.Group();
    leftElbowGroup.position.set(0, -0.32, 0);
    leftShoulderGroup.add(leftElbowGroup);
    jointsRef.current.leftElbow = leftElbowGroup;

    const leftForearmGeo = new THREE.CylinderGeometry(0.055, 0.048, 0.28, 16);
    const leftForearm = new THREE.Mesh(leftForearmGeo, uniformMat);
    leftForearm.position.y = -0.14;
    leftElbowGroup.add(leftForearm);

    const leftWristGroup = new THREE.Group();
    leftWristGroup.position.set(0, -0.28, 0);
    leftElbowGroup.add(leftWristGroup);
    jointsRef.current.leftWrist = leftWristGroup;

    const leftPalmGeo = new THREE.BoxGeometry(0.08, 0.1, 0.025);
    const leftPalm = new THREE.Mesh(leftPalmGeo, skinMat);
    leftPalm.position.y = -0.05;
    leftWristGroup.add(leftPalm);

    // Right Arm Setup
    const rightShoulderGroup = new THREE.Group();
    rightShoulderGroup.position.set(0.35, 1.05, 0);
    avatarGroup.add(rightShoulderGroup);
    jointsRef.current.rightShoulder = rightShoulderGroup;

    const rightUpperArmGeo = new THREE.CylinderGeometry(0.065, 0.055, 0.32, 16);
    const rightUpperArm = new THREE.Mesh(rightUpperArmGeo, uniformMat);
    rightUpperArm.position.y = -0.16;
    rightShoulderGroup.add(rightUpperArm);

    const rightElbowGroup = new THREE.Group();
    rightElbowGroup.position.set(0, -0.32, 0);
    rightShoulderGroup.add(rightElbowGroup);
    jointsRef.current.rightElbow = rightElbowGroup;

    const rightForearmGeo = new THREE.CylinderGeometry(0.055, 0.048, 0.28, 16);
    const rightForearm = new THREE.Mesh(rightForearmGeo, uniformMat);
    rightForearm.position.y = -0.14;
    rightElbowGroup.add(rightForearm);

    const rightWristGroup = new THREE.Group();
    rightWristGroup.position.set(0, -0.28, 0);
    rightElbowGroup.add(rightWristGroup);
    jointsRef.current.rightWrist = rightWristGroup;

    const rightPalmGeo = new THREE.BoxGeometry(0.08, 0.1, 0.025);
    const rightPalm = new THREE.Mesh(rightPalmGeo, skinMat);
    rightPalm.position.y = -0.05;
    rightWristGroup.add(rightPalm);

    // Fingers Setup
    const fingerGeo = new THREE.CylinderGeometry(0.009, 0.007, 0.08, 8);
    const rightFingers: THREE.Mesh[] = [];
    const leftFingers: THREE.Mesh[] = [];

    [-0.03, -0.01, 0.01, 0.03].forEach((xOffset) => {
      const rf = new THREE.Mesh(fingerGeo, skinMat);
      rf.position.set(xOffset, -0.1, 0);
      rightWristGroup.add(rf);
      rightFingers.push(rf);

      const lf = new THREE.Mesh(fingerGeo, skinMat);
      lf.position.set(xOffset, -0.1, 0);
      leftWristGroup.add(lf);
      leftFingers.push(lf);
    });

    jointsRef.current.rightFingers = rightFingers;
    jointsRef.current.leftFingers = leftFingers;

    // Thumbs Setup for realistic numbers and thumbs up/down
    const thumbGeo = new THREE.CylinderGeometry(0.011, 0.009, 0.06, 8);
    const rightThumb = new THREE.Mesh(thumbGeo, skinMat);
    rightThumb.position.set(-0.048, -0.05, 0.01);
    rightThumb.rotation.z = 0.65;
    rightWristGroup.add(rightThumb);
    jointsRef.current.rightThumb = rightThumb;

    const leftThumb = new THREE.Mesh(thumbGeo, skinMat);
    leftThumb.position.set(0.048, -0.05, 0.01);
    leftThumb.rotation.z = -0.65;
    leftWristGroup.add(leftThumb);
    jointsRef.current.leftThumb = leftThumb;

    // Animation Render Loop
    let lastTime = performance.now();

    const animate = () => {
      animFrameId.current = requestAnimationFrame(animate);

      const now = performance.now();
      const delta = (now - lastTime) / 1000;
      lastTime = now;

      if (isPlayingRef.current) {
        animationTimeRef.current += delta * speedRef.current;
        stepTimeRef.current += delta * speedRef.current;

        // Progress to next sign using per-step duration (words ~2.1s, fingerspelled letters ~0.9s)
        const seq = sequenceRef.current;
        const activeStep = seq[activeIndexRef.current];
        const stepDuration = activeStep?.durationSec || 2.1;
        if (stepTimeRef.current >= stepDuration && seq.length > 1) {
          stepTimeRef.current = 0;
          activeIndexRef.current = (activeIndexRef.current + 1) % seq.length;
          setActiveStepIndex(activeIndexRef.current);
        }
      }

      const tSec = animationTimeRef.current;
      const seq = sequenceRef.current;
      const currentStep = seq[activeIndexRef.current] || seq[0];
      const pattern: MotionPattern = currentStep ? currentStep.pattern : 'hand_to_chest';

      const j = jointsRef.current;
      if (!j.rightShoulder || !j.leftShoulder) return;

      // Breathing movement & neutral reset for secondary joint axes
      const breath = Math.sin(tSec * 2.2) * 0.02;
      if (j.neck) j.neck.position.y = 1.12 + breath;
      if (j.head) j.head.rotation.set(0, 0, 0);
      if (j.leftElbow) j.leftElbow.rotation.set(0, 0, 0);
      if (j.rightElbow) j.rightElbow.rotation.set(0, 0, 0);
      if (j.leftWrist) j.leftWrist.rotation.set(0, 0, 0);
      if (j.rightWrist) j.rightWrist.rotation.set(0, 0, 0);

      // Per-finger pose helper: [indexCurled, middleCurled, ringCurled, pinkyCurled]
      const setFingerPose = (fingers: THREE.Mesh[] | undefined, curledStates: [boolean, boolean, boolean, boolean]) => {
        if (!fingers) return;
        fingers.forEach((f, idx) => {
          const curled = curledStates[idx] ?? false;
          f.scale.y = THREE.MathUtils.lerp(f.scale.y, curled ? 0.32 : 1.0, 0.22);
          f.position.y = THREE.MathUtils.lerp(f.position.y, curled ? -0.055 : -0.1, 0.22);
        });
      };

      const setThumbPose = (thumb: THREE.Mesh | undefined, isRight: boolean, extended: boolean) => {
        if (!thumb) return;
        const targetZ = extended ? (isRight ? 0.78 : -0.78) : (isRight ? 0.1 : -0.1);
        thumb.rotation.z = THREE.MathUtils.lerp(thumb.rotation.z, targetZ, 0.22);
        thumb.scale.y = THREE.MathUtils.lerp(thumb.scale.y, extended ? 1.05 : 0.65, 0.22);
      };

      // Backward-compatible uniform finger flex helper
      const flexFingers = (fingers?: THREE.Mesh[], curled: boolean = false) => {
        setFingerPose(fingers, [curled, curled, curled, curled]);
      };

      // Expressive Gestures Keyframes - Elevated in front of chest & chin
      if (pattern === 'hand_to_chest') {
        // مرحباً / سلام / شكراً (Welcome / Peace / Thanks): Right hand sweeps from chest forward politely
        const cycle = (Math.sin(tSec * 3.2) + 1) / 2;
        j.rightShoulder.rotation.x = THREE.MathUtils.lerp(-0.7, -1.15, cycle);
        j.rightShoulder.rotation.z = THREE.MathUtils.lerp(-0.25, -0.45, cycle);
        if (j.rightElbow) j.rightElbow.rotation.x = THREE.MathUtils.lerp(-1.6, -0.75, cycle);
        if (j.rightElbow) j.rightElbow.rotation.y = THREE.MathUtils.lerp(-0.4, 0.1, cycle);
        if (j.rightWrist) j.rightWrist.rotation.x = THREE.MathUtils.lerp(0.3, -0.3, cycle);

        j.leftShoulder.rotation.x = -0.55;
        j.leftShoulder.rotation.z = 0.25;
        if (j.leftElbow) j.leftElbow.rotation.x = -0.95;

        if (j.head) j.head.rotation.x = THREE.MathUtils.lerp(0.04, 0.18, cycle);
        flexFingers(j.rightFingers, false);
      } else if (pattern === 'card_swipe') {
        // بطاقة التعريف / باسبور / شفا (ID Card / Passport / Chifa): Both hands hold and swipe card at chest
        const swipe = Math.sin(tSec * 4.0);
        j.leftShoulder.rotation.x = -0.75;
        j.leftShoulder.rotation.z = 0.35;
        if (j.leftElbow) j.leftElbow.rotation.x = -1.35;
        if (j.leftWrist) j.leftWrist.rotation.x = -0.2;

        j.rightShoulder.rotation.x = -0.75;
        j.rightShoulder.rotation.z = -0.35 + swipe * 0.18;
        if (j.rightElbow) j.rightElbow.rotation.x = -1.35;
        if (j.rightWrist) j.rightWrist.rotation.z = swipe * 0.45;

        if (j.head) j.head.rotation.y = swipe * 0.08;
        flexFingers(j.rightFingers, false);
        flexFingers(j.leftFingers, false);
      } else if (pattern === 'two_hands_open') {
        // شهادة ميلاد / إقامة / كيف / انتظار (Documents / Method): Both hands spread open wide at chest
        const cycle = (Math.sin(tSec * 2.8) + 1) / 2;
        j.rightShoulder.rotation.x = -0.72;
        j.rightShoulder.rotation.z = THREE.MathUtils.lerp(-0.15, -0.65, cycle);
        if (j.rightElbow) j.rightElbow.rotation.x = THREE.MathUtils.lerp(-1.45, -0.85, cycle);
        if (j.rightWrist) j.rightWrist.rotation.x = -0.25;

        j.leftShoulder.rotation.x = -0.72;
        j.leftShoulder.rotation.z = THREE.MathUtils.lerp(0.15, 0.65, cycle);
        if (j.leftElbow) j.leftElbow.rotation.x = THREE.MathUtils.lerp(-1.45, -0.85, cycle);
        if (j.leftWrist) j.leftWrist.rotation.x = -0.25;

        if (j.head) j.head.rotation.x = 0.08;
        flexFingers(j.rightFingers, false);
        flexFingers(j.leftFingers, false);
      } else if (pattern === 'pointing') {
        // توقيع / اليوم / شباك (Sign / Direction / Date): Decisive elevated forward pointing
        const cycle = (Math.sin(tSec * 3.6) + 1) / 2;
        j.rightShoulder.rotation.x = -0.85;
        j.rightShoulder.rotation.z = -0.28;
        if (j.rightElbow) j.rightElbow.rotation.x = THREE.MathUtils.lerp(-1.3, -0.55, cycle);
        if (j.rightWrist) j.rightWrist.rotation.x = 0.4;

        j.leftShoulder.rotation.x = -0.5;
        j.leftShoulder.rotation.z = 0.22;
        if (j.leftElbow) j.leftElbow.rotation.x = -0.9;
        if (j.head) j.head.rotation.x = 0.12;
        flexFingers(j.rightFingers, true);
      } else if (pattern === 'rub_money') {
        // كم / رسوم / طوابع (Fees / Money): Thumb and fingers rubbing actively in front of chest
        const rub = Math.sin(tSec * 7.0);
        j.rightShoulder.rotation.x = -0.8;
        j.rightShoulder.rotation.z = -0.3;
        if (j.rightElbow) j.rightElbow.rotation.x = -1.45;
        if (j.rightWrist) j.rightWrist.rotation.z = rub * 0.45;

        j.leftShoulder.rotation.x = -0.55;
        j.leftShoulder.rotation.z = 0.25;
        if (j.leftElbow) j.leftElbow.rotation.x = -0.95;

        if (j.head) j.head.rotation.x = 0.1;
        flexFingers(j.rightFingers, false);
      } else if (pattern === 'tap_wrist') {
        // متى / وقتاش / موعد (Time / When): Left forearm horizontal, right index tapping wrist
        const tap = (Math.sin(tSec * 5.0) + 1) / 2;
        j.leftShoulder.rotation.x = -0.7;
        j.leftShoulder.rotation.z = 0.4;
        if (j.leftElbow) j.leftElbow.rotation.x = -1.4;
        if (j.leftElbow) j.leftElbow.rotation.y = 0.55;

        j.rightShoulder.rotation.x = -0.8;
        j.rightShoulder.rotation.z = -0.3;
        if (j.rightElbow) j.rightElbow.rotation.x = THREE.MathUtils.lerp(-1.65, -1.25, tap);
        if (j.head) j.head.rotation.x = 0.12;
        flexFingers(j.rightFingers, true);
      } else if (pattern === 'shrug_unknown') {
        // لا أعلم / استفسار (Unknown / Query): Palms up, shoulders shrug, head tilt
        const shrug = (Math.sin(tSec * 2.5) + 1) / 2;
        j.rightShoulder.rotation.x = -0.65;
        j.rightShoulder.rotation.z = -0.45 - shrug * 0.18;
        if (j.rightElbow) j.rightElbow.rotation.x = -1.25;
        if (j.rightWrist) j.rightWrist.rotation.y = 0.9;

        j.leftShoulder.rotation.x = -0.65;
        j.leftShoulder.rotation.z = 0.45 + shrug * 0.18;
        if (j.leftElbow) j.leftElbow.rotation.x = -1.25;
        if (j.leftWrist) j.leftWrist.rotation.y = -0.9;

        if (j.head) j.head.rotation.z = shrug * 0.16;
        flexFingers(j.rightFingers, false);
        flexFingers(j.leftFingers, false);
      } else if (pattern === 'fist_strike') {
        // عمل / ملف / معاملة (Work / Labor / File): Right fist rhythmically striking left palm at chest
        const strike = Math.sin(tSec * 5.0);
        j.leftShoulder.rotation.x = -0.72;
        j.leftShoulder.rotation.z = 0.35;
        if (j.leftElbow) j.leftElbow.rotation.x = -1.35;
        if (j.leftElbow) j.leftElbow.rotation.y = 0.4;

        j.rightShoulder.rotation.x = -0.78 + strike * 0.25;
        j.rightShoulder.rotation.z = -0.35;
        if (j.rightElbow) j.rightElbow.rotation.x = -1.35 + strike * 0.35;
        if (j.rightElbow) j.rightElbow.rotation.y = -0.3;

        if (j.head) j.head.rotation.x = 0.1 + strike * 0.05;
        flexFingers(j.rightFingers, true);
        flexFingers(j.leftFingers, true);
      } else if (pattern === 'balance_scales') {
        // محكمة / قضاء / عدالة (Court / Justice): Alternating hands like scales
        const scaleMotion = Math.sin(tSec * 3.2);
        j.rightShoulder.rotation.x = -0.72;
        j.rightShoulder.rotation.z = -0.42;
        if (j.rightElbow) j.rightElbow.rotation.x = -1.25 + scaleMotion * 0.35;

        j.leftShoulder.rotation.x = -0.72;
        j.leftShoulder.rotation.z = 0.42;
        if (j.leftElbow) j.leftElbow.rotation.x = -1.25 - scaleMotion * 0.35;
        flexFingers(j.rightFingers, false);
        flexFingers(j.leftFingers, false);
      } else if (pattern === 'hands_pleading') {
        // من فضلك (Please): Both palms pressed together politely at center chest
        const plead = (Math.sin(tSec * 2.5) + 1) / 2;
        j.rightShoulder.rotation.x = -0.78;
        j.rightShoulder.rotation.z = -0.25;
        if (j.rightElbow) j.rightElbow.rotation.x = -1.55;
        if (j.rightWrist) j.rightWrist.rotation.y = 0.85;

        j.leftShoulder.rotation.x = -0.78;
        j.leftShoulder.rotation.z = 0.25;
        if (j.leftElbow) j.leftElbow.rotation.x = -1.55;
        if (j.leftWrist) j.leftWrist.rotation.y = -0.85;

        if (j.head) j.head.rotation.x = 0.12 + plead * 0.1;
        flexFingers(j.rightFingers, false);
        flexFingers(j.leftFingers, false);
      } else if (pattern === 'sun_rising') {
        // صباح الخير (Good morning): Hands sweep upward from chest to chin
        const rise = (Math.sin(tSec * 2.8) + 1) / 2;
        j.rightShoulder.rotation.x = THREE.MathUtils.lerp(-0.6, -1.15, rise);
        j.rightShoulder.rotation.z = THREE.MathUtils.lerp(-0.2, -0.6, rise);
        if (j.rightElbow) j.rightElbow.rotation.x = THREE.MathUtils.lerp(-1.45, -0.75, rise);

        j.leftShoulder.rotation.x = THREE.MathUtils.lerp(-0.6, -1.15, rise);
        j.leftShoulder.rotation.z = THREE.MathUtils.lerp(0.2, 0.6, rise);
        if (j.leftElbow) j.leftElbow.rotation.x = THREE.MathUtils.lerp(-1.45, -0.75, rise);

        if (j.head) j.head.rotation.x = THREE.MathUtils.lerp(0.12, -0.06, rise);
        flexFingers(j.rightFingers, false);
        flexFingers(j.leftFingers, false);
      } else if (pattern === 'circular_hands') {
        // دائرة إدارية (Daira / Office): Hands trace a circular seal in the air
        const sin = Math.sin(tSec * 3.5);
        const cos = Math.cos(tSec * 3.5);
        j.rightShoulder.rotation.x = -0.75 + sin * 0.2;
        j.rightShoulder.rotation.z = -0.35 + cos * 0.2;
        if (j.rightElbow) j.rightElbow.rotation.x = -1.25;

        j.leftShoulder.rotation.x = -0.75 + sin * 0.2;
        j.leftShoulder.rotation.z = 0.35 - cos * 0.2;
        if (j.leftElbow) j.leftElbow.rotation.x = -1.25;
        flexFingers(j.rightFingers, false);
        flexFingers(j.leftFingers, false);
      } else if (pattern === 'sweep_outward') {
        // جديد / طلب جديد (New Request): Hands sweep open presenting document
        const sweep = (Math.sin(tSec * 3.0) + 1) / 2;
        j.rightShoulder.rotation.x = -0.75;
        j.rightShoulder.rotation.z = THREE.MathUtils.lerp(-0.2, -0.75, sweep);
        if (j.rightElbow) j.rightElbow.rotation.x = -1.15;

        j.leftShoulder.rotation.x = -0.75;
        j.leftShoulder.rotation.z = THREE.MathUtils.lerp(0.2, 0.75, sweep);
        if (j.leftElbow) j.leftElbow.rotation.x = -1.15;
        flexFingers(j.rightFingers, false);
      } else if (pattern === 'pointing_self') {
        // أنا / مواطن (I / Citizen): Right hand points rhythmically to chest badge
        const pulse = Math.sin(tSec * 3.8) * 0.1;
        j.rightShoulder.rotation.x = -0.8 + pulse;
        j.rightShoulder.rotation.z = -0.3;
        if (j.rightElbow) j.rightElbow.rotation.x = -1.7 - pulse;
        if (j.rightWrist) j.rightWrist.rotation.x = 0.45;
        if (j.head) j.head.rotation.x = 0.12;
        flexFingers(j.rightFingers, true);
      } else if (pattern === 'open_hand_agent') {
        // أنت / عون الاستقبال (You / Agent): Polite open palm gesture towards citizen
        const agentGesture = Math.sin(tSec * 2.8);
        j.rightShoulder.rotation.x = -0.75;
        j.rightShoulder.rotation.z = -0.3;
        if (j.rightElbow) j.rightElbow.rotation.x = -0.9 + agentGesture * 0.2;
        if (j.rightWrist) j.rightWrist.rotation.x = -0.2;
        flexFingers(j.rightFingers, false);
      } else if (pattern === 'thumbs_up') {
        // نعم / جاهز ومطابق (Approved / Ready): Thumb up with lively nod & arm pulse
        const nod = Math.sin(tSec * 3.8);
        j.rightShoulder.rotation.x = -0.75 + nod * 0.12;
        j.rightShoulder.rotation.z = -0.3;
        if (j.rightElbow) j.rightElbow.rotation.x = -1.35 + nod * 0.15;
        if (j.rightWrist) j.rightWrist.rotation.z = 0.35;
        flexFingers(j.rightFingers, true);
        if (j.head) j.head.rotation.x = 0.12 + nod * 0.1;
      } else if (pattern === 'thumbs_down') {
        // لا / غير مكتمل (Incomplete): Thumb down with head shake & pulse
        const shake = Math.sin(tSec * 4.0);
        j.rightShoulder.rotation.x = -0.75 + shake * 0.1;
        j.rightShoulder.rotation.z = -0.3;
        if (j.rightElbow) j.rightElbow.rotation.x = -1.35 + shake * 0.12;
        if (j.rightWrist) j.rightWrist.rotation.z = -1.35;
        flexFingers(j.rightFingers, true);
        if (j.head) j.head.rotation.y = shake * 0.18;
      } else if (pattern === 'heart_touch') {
        // حب / سعادة / ألم صدر (Love / Mother / Chest Pain): Gentle circular touch over heart
        const heartBeat = Math.sin(tSec * 3.5);
        j.rightShoulder.rotation.x = -0.82;
        j.rightShoulder.rotation.z = -0.45 + heartBeat * 0.08;
        if (j.rightElbow) j.rightElbow.rotation.x = -1.75;
        if (j.rightElbow) j.rightElbow.rotation.y = -0.45;
        if (j.rightWrist) j.rightWrist.rotation.x = 0.25;
        j.leftShoulder.rotation.x = -0.58;
        j.leftShoulder.rotation.z = 0.22;
        if (j.leftElbow) j.leftElbow.rotation.x = -0.95;
        if (j.head) j.head.rotation.x = 0.12;
        flexFingers(j.rightFingers, false);
      } else if (pattern === 'eat_drink') {
        // طعام / ماء / دواء (Eat / Drink / Medicine): Right hand brings cup/food to mouth rhythmically
        const sip = (Math.sin(tSec * 4.2) + 1) / 2;
        j.rightShoulder.rotation.x = THREE.MathUtils.lerp(-0.75, -1.05, sip);
        j.rightShoulder.rotation.z = -0.22;
        if (j.rightElbow) j.rightElbow.rotation.x = THREE.MathUtils.lerp(-1.25, -2.05, sip);
        if (j.rightWrist) j.rightWrist.rotation.x = 0.35;
        j.leftShoulder.rotation.x = -0.55;
        j.leftShoulder.rotation.z = 0.22;
        if (j.leftElbow) j.leftElbow.rotation.x = -0.95;
        if (j.head) j.head.rotation.x = THREE.MathUtils.lerp(0.05, -0.1, sip);
        setFingerPose(j.rightFingers, [false, false, true, true]);
      } else if (pattern === 'sleep_rest') {
        // نوم / راحة / تعبان (Sleep / Rest / Tired): Palms pressed near tilted cheek
        const rest = Math.sin(tSec * 2.0) * 0.05;
        j.rightShoulder.rotation.x = -0.95;
        j.rightShoulder.rotation.z = -0.45;
        if (j.rightElbow) j.rightElbow.rotation.x = -2.05;
        if (j.rightWrist) j.rightWrist.rotation.z = 0.3;
        j.leftShoulder.rotation.x = -0.55;
        j.leftShoulder.rotation.z = 0.25;
        if (j.leftElbow) j.leftElbow.rotation.x = -0.95;
        if (j.head) {
          j.head.rotation.z = 0.28 + rest;
          j.head.rotation.x = 0.1;
        }
        flexFingers(j.rightFingers, false);
      } else if (pattern === 'phone_call') {
        // هاتف / إسعاف / اتصال (Phone / Call / Emergency): Thumb+pinky phone shape near ear
        const pulse = Math.sin(tSec * 4.5) * 0.08;
        j.rightShoulder.rotation.x = -0.95 + pulse;
        j.rightShoulder.rotation.z = -0.42;
        if (j.rightElbow) j.rightElbow.rotation.x = -1.95;
        if (j.rightWrist) j.rightWrist.rotation.y = 0.6;
        j.leftShoulder.rotation.x = -0.55;
        j.leftShoulder.rotation.z = 0.22;
        if (j.leftElbow) j.leftElbow.rotation.x = -0.95;
        if (j.head) j.head.rotation.z = 0.12;
        setFingerPose(j.rightFingers, [true, true, true, false]);
        setThumbPose(j.rightThumb, true, true);
      } else if (pattern === 'drive_steer') {
        // سيارة / حافلة / سفر (Car / Bus / Transport): Both hands steer wheel smoothly
        const steer = Math.sin(tSec * 3.2) * 0.32;
        j.rightShoulder.rotation.x = -0.82 + steer * 0.3;
        j.rightShoulder.rotation.z = -0.35;
        if (j.rightElbow) j.rightElbow.rotation.x = -1.25;
        j.leftShoulder.rotation.x = -0.82 - steer * 0.3;
        j.leftShoulder.rotation.z = 0.35;
        if (j.leftElbow) j.leftElbow.rotation.x = -1.25;
        if (j.head) j.head.rotation.z = steer * 0.2;
        flexFingers(j.rightFingers, true);
        flexFingers(j.leftFingers, true);
      } else if (pattern === 'roof_home') {
        // بيت / مستشفى / مدرسة / سكن (Home / Hospital / Roof): Hands form peaked roof above chest
        const pulse = (Math.sin(tSec * 2.5) + 1) / 2;
        j.rightShoulder.rotation.x = -0.85;
        j.rightShoulder.rotation.z = -0.38;
        if (j.rightElbow) j.rightElbow.rotation.x = -1.65;
        if (j.rightWrist) j.rightWrist.rotation.z = -0.55;
        j.leftShoulder.rotation.x = -0.85;
        j.leftShoulder.rotation.z = 0.38;
        if (j.leftElbow) j.leftElbow.rotation.x = -1.65;
        if (j.leftWrist) j.leftWrist.rotation.z = 0.55;
        if (j.head) j.head.rotation.x = 0.08 + pulse * 0.06;
        flexFingers(j.rightFingers, false);
        flexFingers(j.leftFingers, false);
      } else if (pattern === 'write_sign') {
        // كتابة / توقيع / مدرسة (Write / Sign): Right hand writes across open left palm
        const writeWave = Math.sin(tSec * 6.0);
        j.leftShoulder.rotation.x = -0.75;
        j.leftShoulder.rotation.z = 0.32;
        if (j.leftElbow) j.leftElbow.rotation.x = -1.35;
        if (j.leftWrist) j.leftWrist.rotation.x = -0.45;
        j.rightShoulder.rotation.x = -0.78;
        j.rightShoulder.rotation.z = -0.25 + writeWave * 0.14;
        if (j.rightElbow) j.rightElbow.rotation.x = -1.35 + Math.cos(tSec * 6.0) * 0.12;
        if (j.head) j.head.rotation.x = 0.18;
        setFingerPose(j.rightFingers, [false, true, true, true]);
        flexFingers(j.leftFingers, false);
      } else if (pattern === 'wave_bye') {
        // مع السلامة / وداعاً (Goodbye): Friendly elevated hand wave
        const wave = Math.sin(tSec * 5.0);
        j.rightShoulder.rotation.x = -0.95;
        j.rightShoulder.rotation.z = -0.55 + wave * 0.18;
        if (j.rightElbow) j.rightElbow.rotation.x = -1.45;
        if (j.rightWrist) j.rightWrist.rotation.z = wave * 0.35;
        j.leftShoulder.rotation.x = -0.55;
        j.leftShoulder.rotation.z = 0.22;
        if (j.leftElbow) j.leftElbow.rotation.x = -0.95;
        if (j.head) j.head.rotation.y = wave * 0.1;
        flexFingers(j.rightFingers, false);
      } else if (pattern === 'question_tilt') {
        // أين / كيف / لماذا / ماذا (Where / How / Why): Palms open questioning tilt
        const q = Math.sin(tSec * 3.0);
        j.rightShoulder.rotation.x = -0.72;
        j.rightShoulder.rotation.z = -0.42 - q * 0.12;
        if (j.rightElbow) j.rightElbow.rotation.x = -1.25;
        if (j.rightWrist) j.rightWrist.rotation.y = 0.8;
        j.leftShoulder.rotation.x = -0.72;
        j.leftShoulder.rotation.z = 0.42 + q * 0.12;
        if (j.leftElbow) j.leftElbow.rotation.x = -1.25;
        if (j.leftWrist) j.leftWrist.rotation.y = -0.8;
        if (j.head) j.head.rotation.z = 0.18;
        flexFingers(j.rightFingers, false);
        flexFingers(j.leftFingers, false);
      } else if (pattern === 'num_1') {
        const bob = Math.sin(tSec * 3.5);
        j.rightShoulder.rotation.x = -0.78 + bob * 0.1;
        j.rightShoulder.rotation.z = -0.28;
        if (j.rightElbow) j.rightElbow.rotation.x = -1.48 + bob * 0.12;
        setFingerPose(j.rightFingers, [false, true, true, true]);
        setThumbPose(j.rightThumb, true, false);
        if (j.head) j.head.rotation.x = 0.08 + bob * 0.05;
      } else if (pattern === 'num_2') {
        const bob = Math.sin(tSec * 3.5);
        j.rightShoulder.rotation.x = -0.78 + bob * 0.1;
        j.rightShoulder.rotation.z = -0.28;
        if (j.rightElbow) j.rightElbow.rotation.x = -1.48 + bob * 0.12;
        setFingerPose(j.rightFingers, [false, false, true, true]);
        setThumbPose(j.rightThumb, true, false);
        if (j.head) j.head.rotation.x = 0.08 + bob * 0.05;
      } else if (pattern === 'num_3') {
        const bob = Math.sin(tSec * 3.5);
        j.rightShoulder.rotation.x = -0.78 + bob * 0.1;
        j.rightShoulder.rotation.z = -0.28;
        if (j.rightElbow) j.rightElbow.rotation.x = -1.48 + bob * 0.12;
        setFingerPose(j.rightFingers, [false, false, false, true]);
        setThumbPose(j.rightThumb, true, false);
        if (j.head) j.head.rotation.x = 0.08 + bob * 0.05;
      } else if (pattern === 'num_4') {
        const bob = Math.sin(tSec * 3.5);
        j.rightShoulder.rotation.x = -0.78 + bob * 0.1;
        j.rightShoulder.rotation.z = -0.28;
        if (j.rightElbow) j.rightElbow.rotation.x = -1.48 + bob * 0.12;
        setFingerPose(j.rightFingers, [false, false, false, false]);
        setThumbPose(j.rightThumb, true, false);
        if (j.head) j.head.rotation.x = 0.08 + bob * 0.05;
      } else if (pattern === 'num_5') {
        const bob = Math.sin(tSec * 3.5);
        j.rightShoulder.rotation.x = -0.78 + bob * 0.1;
        j.rightShoulder.rotation.z = -0.28;
        if (j.rightElbow) j.rightElbow.rotation.x = -1.48 + bob * 0.12;
        setFingerPose(j.rightFingers, [false, false, false, false]);
        setThumbPose(j.rightThumb, true, true);
        if (j.head) j.head.rotation.x = 0.08 + bob * 0.05;
      } else if (pattern.startsWith('fs_')) {
        // Arabic / Latin Fingerspelling Handshapes (distinct finger configuration per letter)
        const pulse = Math.sin(tSec * 4.5) * 0.06;
        j.rightShoulder.rotation.x = -0.82 + pulse;
        j.rightShoulder.rotation.z = -0.32;
        if (j.rightElbow) j.rightElbow.rotation.x = -1.55;
        j.leftShoulder.rotation.x = -0.52;
        j.leftShoulder.rotation.z = 0.22;
        if (j.leftElbow) j.leftElbow.rotation.x = -0.9;
        if (j.head) j.head.rotation.x = 0.08;

        if (pattern === 'fs_fist') {
          setFingerPose(j.rightFingers, [true, true, true, true]);
          setThumbPose(j.rightThumb, true, false);
        } else if (pattern === 'fs_point') {
          setFingerPose(j.rightFingers, [false, true, true, true]);
          setThumbPose(j.rightThumb, true, false);
        } else if (pattern === 'fs_two') {
          setFingerPose(j.rightFingers, [false, false, true, true]);
          setThumbPose(j.rightThumb, true, false);
        } else if (pattern === 'fs_three') {
          setFingerPose(j.rightFingers, [false, false, false, true]);
          setThumbPose(j.rightThumb, true, false);
        } else if (pattern === 'fs_pinch') {
          if (j.rightWrist) j.rightWrist.rotation.x = 0.45;
          setFingerPose(j.rightFingers, [true, false, false, false]);
          setThumbPose(j.rightThumb, true, true);
        } else if (pattern === 'fs_hook') {
          if (j.rightWrist) j.rightWrist.rotation.z = 0.35;
          setFingerPose(j.rightFingers, [true, true, true, true]);
          setThumbPose(j.rightThumb, true, true);
        } else if (pattern === 'fs_pinky') {
          setFingerPose(j.rightFingers, [true, true, true, false]);
          setThumbPose(j.rightThumb, true, false);
        } else if (pattern === 'fs_l_shape') {
          setFingerPose(j.rightFingers, [false, true, true, true]);
          setThumbPose(j.rightThumb, true, true);
        } else if (pattern === 'fs_horns') {
          setFingerPose(j.rightFingers, [false, true, true, false]);
          setThumbPose(j.rightThumb, true, false);
        } else if (pattern === 'fs_call') {
          setFingerPose(j.rightFingers, [true, true, true, false]);
          setThumbPose(j.rightThumb, true, true);
        } else {
          // fs_open
          setFingerPose(j.rightFingers, [false, false, false, false]);
          setThumbPose(j.rightThumb, true, true);
        }
      } else {
        // Natural resting / breathing motion in front of chest
        const idleWave = Math.sin(tSec * 1.8) * 0.04;
        j.rightShoulder.rotation.x = -0.6 + idleWave;
        j.rightShoulder.rotation.z = -0.25;
        if (j.rightElbow) j.rightElbow.rotation.x = -1.15;

        j.leftShoulder.rotation.x = -0.6 - idleWave;
        j.leftShoulder.rotation.z = 0.25;
        if (j.leftElbow) j.leftElbow.rotation.x = -1.15;
        flexFingers(j.rightFingers, false);
      }

      renderer.render(scene, camera);
    };

    animate();

    const handleResize = () => {
      if (!mountRef.current || !rendererRef.current || !cameraRef.current) return;
      const w = mountRef.current.clientWidth;
      const h = mountRef.current.clientHeight || 360;
      if (w <= 0 || h <= 0) return;
      cameraRef.current.aspect = w / h;
      cameraRef.current.updateProjectionMatrix();
      rendererRef.current.setSize(w, h, false);
    };

    const resizeObserver = new ResizeObserver(() => handleResize());
    resizeObserver.observe(container);
    window.addEventListener('resize', handleResize);

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener('resize', handleResize);
      if (animFrameId.current) cancelAnimationFrame(animFrameId.current);
      while (container.firstChild) {
        container.removeChild(container.firstChild);
      }
      if (rendererRef.current) {
        rendererRef.current.dispose();
      }
    };
  }, []);

  // Camera View Toggle
  useEffect(() => {
    if (!cameraRef.current) return;
    const cam = cameraRef.current;
    if (cameraView === 'front') {
      cam.position.set(0, 1.18, 2.35);
      cam.lookAt(0, 1.08, 0);
    } else if (cameraView === 'angled') {
      cam.position.set(1.1, 1.3, 2.25);
      cam.lookAt(0, 1.08, 0);
    } else if (cameraView === 'hands') {
      cam.position.set(0, 1.12, 1.75);
      cam.lookAt(0, 1.08, 0);
    }
  }, [cameraView]);

  const activeSign = effectiveSequence[activeStepIndex] || effectiveSequence[0];

  // Quick Sign Click Presets covering daily life, health, travel, and public service
  const quickSignButtons = [
    { label: 'مرحباً', text: 'مرحباً بك' },
    { label: 'كيف حالك؟', text: 'كيف حالك' },
    { label: 'من فضلك', text: 'من فضلك' },
    { label: 'أحتاج مساعدة', text: 'ساعدني' },
    { label: 'طبيب / صحة', text: 'طبيب مستشفى' },
    { label: 'طوارئ / إسعاف', text: 'إسعاف طوارئ' },
    { label: 'ماء / طعام', text: 'ماء طعام' },
    { label: 'سيارة / نقل', text: 'سيارة حافلة' },
    { label: 'هاتف / اتصال', text: 'هاتف اتصال' },
    { label: 'بطاقة التعريف', text: 'بطاقة التعريف الوطنية' },
    { label: 'أين المكان؟', text: 'أين' },
    { label: 'نعم / موافق', text: 'نعم' },
    { label: 'شكراً جزيلاً', text: 'شكراً' }
  ];

  return (
    <div className="flex flex-col h-full bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl relative">
      {/* Top Status Bar with Recipient Indication */}
      <div className="flex flex-wrap items-center justify-between px-4 py-3 bg-slate-950/85 border-b border-slate-800 backdrop-blur-md z-10 gap-2">
        <div className="flex items-center gap-2">
          <Bot size={18} className="text-cyan-400 animate-pulse" />
          <span className="text-xs font-bold text-white">
            {language === 'ar' ? 'المترجم الآلي للمستقبل (الأصم)' : 'Avatar Traducteur pour le Destinataire'}
          </span>
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-400 bg-emerald-950/60 border border-emerald-800 px-2 py-0.5 rounded-full">
            <CheckCircle2 size={12} />
            {language === 'ar' ? 'عرض حي للإشارات' : 'Animation fluide LSA'}
          </span>
        </div>

        {/* Camera Views */}
        <div className="flex items-center gap-1 bg-slate-900 border border-slate-700/80 p-0.5 rounded-xl text-xs">
          <button
            onClick={() => setCameraView('front')}
            className={`px-2.5 py-1 rounded-lg transition-colors ${
              cameraView === 'front' ? 'bg-blue-600 text-white font-bold' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Eye size={13} className="inline mr-1" />
            <span>{t.textToSign.front}</span>
          </button>
          <button
            onClick={() => setCameraView('angled')}
            className={`px-2.5 py-1 rounded-lg transition-colors ${
              cameraView === 'angled' ? 'bg-blue-600 text-white font-bold' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <span>{t.textToSign.angled}</span>
          </button>
          <button
            onClick={() => setCameraView('hands')}
            className={`px-2.5 py-1 rounded-lg transition-colors ${
              cameraView === 'hands' ? 'bg-blue-600 text-white font-bold' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <ZoomIn size={13} className="inline mr-1" />
            <span>{t.textToSign.handsFocus}</span>
          </button>
        </div>
      </div>

      {/* 3D Canvas Viewport */}
      <div className="relative flex-1 min-h-[320px] w-full overflow-hidden">
        <div className="absolute inset-0 w-full h-full" ref={mountRef} />
        {/* Caption Subtitles & Sequence HUD - Low profile and non-intrusive */}
        {activeSign && (
          <div className="absolute bottom-2 inset-x-4 flex flex-col items-center pointer-events-none z-10 space-y-1.5">
            {effectiveSequence.length > 1 && (
              <div className="flex items-center gap-1.5 bg-slate-950/85 backdrop-blur-md px-3 py-1 rounded-full border border-cyan-800/80 text-[11px] shadow-lg">
                <span className="text-slate-400">
                  {language === 'ar' ? `تسلسل الإشارات (${activeStepIndex + 1} / ${effectiveSequence.length}):` : `Séquence (${activeStepIndex + 1} / ${effectiveSequence.length}) :`}
                </span>
                <span className="text-cyan-300 font-bold underline decoration-cyan-500">{activeSign.word}</span>
              </div>
            )}

            <div className="px-4 py-2 bg-slate-950/90 border border-cyan-500/60 rounded-xl backdrop-blur-md shadow-2xl text-center max-w-md w-full">
              <span className="text-[10px] text-cyan-400 font-bold uppercase tracking-wider block">
                {activeSign.isFingerspelled
                  ? (language === 'ar' ? `تهجئة إشارية شاملة [${activeSign.gloss}]` : `Épellation universelle [${activeSign.gloss}]`)
                  : (language === 'ar' ? `الإشارة المترجمة للمستقبل [${activeSign.gloss}]` : `Signe pour le citoyen [${activeSign.gloss}]`)}
              </span>
              <span className="text-sm sm:text-base font-black text-white block mt-0.5">
                {language === 'ar' ? activeSign.labelAr : activeSign.labelFr}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Quick Click Sign Bar (Instant testing) */}
      <div className="px-3 py-2 bg-slate-950/95 border-t border-slate-800/80 overflow-x-auto flex items-center gap-1.5 text-xs">
        <span className="text-[10px] text-slate-400 font-bold uppercase shrink-0 mr-1">
          {language === 'ar' ? 'إشارات فورية:' : 'Signes rapides :'}
        </span>
        {quickSignButtons.map((btn, idx) => (
          <button
            key={idx}
            onClick={() => {
              const steps = translateSentenceToSignSequence(btn.text);
              const firstStep = steps[0];
              if (firstStep) {
                const step: SignStep = { ...firstStep, word: btn.label };
                setOverrideSequence([step]);
                sequenceRef.current = [step];
                activeIndexRef.current = 0;
                setActiveStepIndex(0);
                stepTimeRef.current = 0;
              }
            }}
            className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-blue-600 hover:text-white border border-slate-800 text-slate-300 font-semibold shrink-0 text-xs transition-colors"
          >
            {btn.label}
          </button>
        ))}
      </div>

      {/* Bottom Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 bg-slate-950/90 border-t border-slate-800 z-10">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-semibold shadow transition-colors"
          >
            <Play size={14} className={isPlaying ? 'fill-white' : ''} />
            <span>{isPlaying ? (language === 'ar' ? 'إيقاف مؤقت' : 'Pause') : (language === 'ar' ? 'تشغيل' : 'Lecture')}</span>
          </button>

          <button
            onClick={() => {
              animationTimeRef.current = 0;
              stepTimeRef.current = 0;
              activeIndexRef.current = 0;
              setActiveStepIndex(0);
              setIsPlaying(true);
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-semibold border border-slate-700 transition-colors"
          >
            <RotateCcw size={14} />
            <span>{t.textToSign.replay}</span>
          </button>

          {activeSign && (
            <button
              onClick={() => speak(language === 'ar' ? activeSign.labelAr : activeSign.labelFr, language)}
              className="p-1.5 text-slate-400 hover:text-cyan-400 hover:bg-slate-800 rounded-xl transition-colors"
              title="Écouter le signe"
            >
              <Volume2 size={16} />
            </button>
          )}
        </div>

        {/* Speed Controls */}
        <div className="flex items-center gap-1 text-xs text-slate-300">
          <span className="text-slate-400 mr-1">{t.textToSign.speed}</span>
          {[0.5, 0.75, 1.0, 1.25, 1.5].map(speed => (
            <button
              key={speed}
              onClick={() => setPlaybackSpeed(speed)}
              className={`px-2 py-1 rounded-lg text-xs transition-colors ${
                playbackSpeed === speed
                  ? 'bg-blue-600 text-white font-bold'
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
              }`}
            >
              {speed}x
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
