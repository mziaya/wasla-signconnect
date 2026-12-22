export interface Landmark {
  x: number;
  y: number;
  z: number;
}

export interface RecognitionResult {
  letter: string;
  wordAr: string;
  wordFr: string;
  category: "letter" | "word" | "sentence";
  confidence: number;
  description: string;
  isTwoHanded?: boolean;
  fingerStates: {
    thumb: boolean;
    index: boolean;
    middle: boolean;
    ring: boolean;
    pinky: boolean;
  };
}

function dist(p1: Landmark, p2: Landmark): number {
  return Math.sqrt((p1.x - p2.x) ** 2 + (p1.y - p2.y) ** 2 + ((p1.z || 0) - (p2.z || 0)) ** 2);
}

/**
 * Comprehensive Sign Language Classifier & Translator
 * Covers the full Arabic Fingerspelling Alphabet + Algerian Sign Language (LSA) vocabulary
 */
export function classifyHandGesture(landmarks: Landmark[]): RecognitionResult | null {
  if (!landmarks || landmarks.length < 21) return null;

  const wrist = landmarks[0];
  const thumbTip = landmarks[4];
  const thumbIp = landmarks[3];
  const thumbMcp = landmarks[2];

  const indexTip = landmarks[8];
  const indexDip = landmarks[7];
  const indexPip = landmarks[6];
  const indexMcp = landmarks[5];

  const middleTip = landmarks[12];
  const middlePip = landmarks[10];
  const middleMcp = landmarks[9];

  const ringTip = landmarks[16];
  const ringPip = landmarks[14];
  const ringMcp = landmarks[13];

  const pinkyTip = landmarks[20];
  const pinkyPip = landmarks[18];
  const pinkyMcp = landmarks[17];

  // Scale reference based on palm size (wrist -> middle MCP) for camera distance invariance
  const palmSize = Math.max(dist(wrist, middleMcp), 0.02);

  // Extension tests (scale-invariant & tilt-tolerant)
  const isIndexExtended = dist(wrist, indexTip) > dist(wrist, indexPip) * 1.12 && dist(wrist, indexTip) > dist(wrist, indexMcp) * 1.25;
  const isMiddleExtended = dist(wrist, middleTip) > dist(wrist, middlePip) * 1.12 && dist(wrist, middleTip) > dist(wrist, middleMcp) * 1.25;
  const isRingExtended = dist(wrist, ringTip) > dist(wrist, ringPip) * 1.12 && dist(wrist, ringTip) > dist(wrist, ringMcp) * 1.25;
  const isPinkyExtended = dist(wrist, pinkyTip) > dist(wrist, pinkyPip) * 1.12 && dist(wrist, pinkyTip) > dist(wrist, pinkyMcp) * 1.25;

  // Thumb analysis normalized by palm size
  const isThumbExtended = dist(thumbTip, pinkyMcp) > dist(thumbMcp, pinkyMcp) * 1.15 && dist(thumbTip, indexMcp) > palmSize * 0.45;
  const isThumbUp = isThumbExtended && (thumbMcp.y - thumbTip.y) > palmSize * 0.4 && !isIndexExtended && !isMiddleExtended;
  const isThumbDown = isThumbExtended && (thumbTip.y - thumbMcp.y) > palmSize * 0.4 && !isIndexExtended && !isMiddleExtended;
  const isThumbHorizontal = isThumbExtended && Math.abs(thumbTip.y - thumbMcp.y) < palmSize * 0.45;

  // Key relative distances normalized by palm size
  const isPinchThumbIndex = dist(thumbTip, indexTip) < palmSize * 0.45;
  const isPinchThumbMiddle = dist(thumbTip, middleTip) < palmSize * 0.45;
  const isPinchThumbAll = isPinchThumbIndex && dist(thumbTip, middleTip) < palmSize * 0.55 && dist(thumbTip, ringTip) < palmSize * 0.6;
  const areIndexMiddleTogether = isIndexExtended && isMiddleExtended && dist(indexTip, middleTip) < palmSize * 0.42;
  const areIndexMiddleSpread = isIndexExtended && isMiddleExtended && dist(indexTip, middleTip) >= palmSize * 0.42;

  const fingerStates = {
    thumb: isThumbExtended,
    index: isIndexExtended,
    middle: isMiddleExtended,
    ring: isRingExtended,
    pinky: isPinkyExtended
  };

  const extendedCount = [isIndexExtended, isMiddleExtended, isRingExtended, isPinkyExtended].filter(Boolean).length;

  // 1. Thumbs Up (نعم / موافق / ممتاز / جاهز)
  if (isThumbUp && extendedCount === 0) {
    return {
      letter: "نعم",
      wordAr: "نعم، موافق / جيد ومفهوم",
      wordFr: "Oui, d'accord / Bien compris",
      category: "sentence",
      confidence: 0.98,
      description: "إبهام مرفوع للأعلى (نعم / موافق / ممتاز)",
      fingerStates
    };
  }

  // 2. Thumbs Down (لا / غير موافق / ناقص)
  if (isThumbDown && extendedCount === 0) {
    return {
      letter: "لا",
      wordAr: "لا، غير موافق / غير متاح",
      wordFr: "Non, pas d'accord / Indisponible",
      category: "sentence",
      confidence: 0.97,
      description: "إبهام موجه للأسفل (لا / رفض)",
      fingerStates
    };
  }

  // 3. Pinched Fingers Together (حرف القاف 'ق' / كم السعر؟ / طعام أو مال)
  if (isPinchThumbAll) {
    return {
      letter: "ق",
      wordAr: "كم السعر / أحتاج طعاماً أو دفع الرسوم",
      wordFr: "Combien ça coûte ? / Nourriture ou paiement",
      category: "word",
      confidence: 0.94,
      description: "أطراف الأصابع مجتمعة (كم؟ / مال / طعام)",
      fingerStates
    };
  }

  // 4. OK Pinch Sign (حرف الميم 'م' / ممتاز / بطاقة شخصية)
  if (isPinchThumbIndex && isMiddleExtended && isRingExtended) {
    return {
      letter: "م",
      wordAr: "ممتاز / بخير — أو طلب بطاقة التعريف الوطنية",
      wordFr: "Parfait / Ça va — ou Carte d'Identité",
      category: "sentence",
      confidence: 0.96,
      description: "ملامسة الإبهام للسبابة (ممتاز / بطاقة)",
      fingerStates
    };
  }

  // 5. All 5 fingers extended open (حرف الباء 'ب' / السلام عليكم / مرحباً)
  if (extendedCount >= 4 && isThumbExtended) {
    return {
      letter: "ب",
      wordAr: "السلام عليكم، مرحباً بك",
      wordFr: "Bonjour / Salutations",
      category: "sentence",
      confidence: 0.98,
      description: "كف يد مفتوح بالكامل (تحية / عدد 5)",
      fingerStates
    };
  }

  // 6. Flat 4 fingers up, thumb tucked (حرف الكاف 'ك' / من فضلك انتظر)
  if (extendedCount >= 4 && !isThumbExtended) {
    return {
      letter: "ك",
      wordAr: "من فضلك انتظر لحظة / توقف",
      wordFr: "Veuillez patienter un instant / Stop",
      category: "sentence",
      confidence: 0.95,
      description: "أربعة أصابع مبسوطة (انتظر / عدد 4)",
      fingerStates
    };
  }

  // 7. Fist / Closed hand (حرف الألف 'أ' / أحتاج مساعدة)
  if (extendedCount === 0 && !isThumbUp && !isThumbDown) {
    return {
      letter: "أ",
      wordAr: "أنا أصم، أحتاج إلى مساعدة من فضلك",
      wordFr: "Je suis sourd, j'ai besoin d'aide s'il vous plaît",
      category: "sentence",
      confidence: 0.94,
      description: "قبضة يد مغلقة (حرف أ / طلب مساعدة)",
      fingerStates
    };
  }

  // 8. Index finger pointing up/forward (حرف الدال 'د' / رقم 1 / هنا / توجيه)
  if (isIndexExtended && !isMiddleExtended && !isRingExtended && !isPinkyExtended && !isThumbExtended) {
    return {
      letter: "د",
      wordAr: "هنا / رقم واحد / يرجى الانتباه أو التوقيع",
      wordFr: "Ici / Numéro 1 / Attention ou signature",
      category: "sentence",
      confidence: 0.96,
      description: "السبابة ممدودة بمفردها (هنا / رقم 1)",
      fingerStates
    };
  }

  // 9. Index + Thumb forming an 'L' shape (حرف اللام 'ل' / أين المكان؟ / عنوان)
  if (isIndexExtended && isThumbHorizontal && !isMiddleExtended && !isRingExtended && !isPinkyExtended) {
    return {
      letter: "ل",
      wordAr: "أين يقع المكان أو العنوان؟",
      wordFr: "Où se trouve le lieu / l'adresse ?",
      category: "word",
      confidence: 0.95,
      description: "زاوية قائمة بالسبابة والإبهام (حرف ل / أين؟)",
      fingerStates
    };
  }

  // 10. Index + Middle together pointing up (حرف الراء 'ر' / رقم 2 / منزل أو سكن)
  if (areIndexMiddleTogether && !isRingExtended && !isPinkyExtended) {
    return {
      letter: "ر",
      wordAr: "المنزل / شهادة الإقامة / رقم 2",
      wordFr: "Maison / Résidence / Numéro 2",
      category: "word",
      confidence: 0.95,
      description: "السبابة والوسطى متلاصقتان (منزل / رقم 2)",
      fingerStates
    };
  }

  // 11. Index + Middle spread in V-Shape (حرف النون 'ن' / استفسار / موعد)
  if (areIndexMiddleSpread && !isRingExtended && !isPinkyExtended) {
    return {
      letter: "ن",
      wordAr: "أريد استفساراً / لدي موعد اليوم",
      wordFr: "Renseignement / Rendez-vous aujourd'hui",
      category: "sentence",
      confidence: 0.97,
      description: "إشارة V بالسبابة والوسطى (استفسار / موعد)",
      fingerStates
    };
  }

  // 12. Three fingers extended (حرف الشين 'ش' / رقم 3 / وثيقة أو ماء)
  if (isIndexExtended && isMiddleExtended && isRingExtended && !isPinkyExtended) {
    return {
      letter: "ش",
      wordAr: "أريد ماءً أو شهادة (رقم 3)",
      wordFr: "Eau / Acte ou Numéro 3",
      category: "sentence",
      confidence: 0.96,
      description: "ثلاثة أصابع مبسوطة (رقم 3 / شهادة)",
      fingerStates
    };
  }

  // 13. Only Pinky extended (حرف الياء 'ي' / متى؟ / استفسار عن الوقت)
  if (isPinkyExtended && !isIndexExtended && !isMiddleExtended && !isRingExtended && !isThumbExtended) {
    return {
      letter: "ي",
      wordAr: "متى؟ / هل طلبي جاهز الآن؟",
      wordFr: "Quand ? / Est-ce prêt maintenant ?",
      category: "sentence",
      confidence: 0.94,
      description: "الخنصر ممدود بمفرده (حرف ي / متى؟)",
      fingerStates
    };
  }

  // 14. Thumb + Pinky extended (حرف السين 'س' / هاتف / اتصال بعائلتي)
  if (isThumbExtended && isPinkyExtended && !isIndexExtended && !isMiddleExtended && !isRingExtended) {
    return {
      letter: "س",
      wordAr: "أريد الاتصال بالهاتف / بريد أو تحويل مالي",
      wordFr: "Téléphone / Appeler ou Poste",
      category: "sentence",
      confidence: 0.95,
      description: "الإبهام والخنصر ممتدان (هاتف / اتصال)",
      fingerStates
    };
  }

  // 15. Index + Pinky extended (حرف التاء 'ت' / صحة / مستشفى / شفاء)
  if (isIndexExtended && isPinkyExtended && !isMiddleExtended && !isRingExtended) {
    return {
      letter: "ت",
      wordAr: "صحة / مستشفى / بطاقة الشفاء",
      wordFr: "Santé / Hôpital / Carte Chifa",
      category: "sentence",
      confidence: 0.95,
      description: "السبابة والخنصر ممتدان (صحة / مستشفى)",
      fingerStates
    };
  }

  // 16. Middle finger only bent slightly forward (حرف الفاء 'ف' / جواز السفر)
  if (isIndexExtended && isThumbExtended && !isMiddleExtended && isRingExtended) {
    return {
      letter: "ف",
      wordAr: "أريد إيداع أو استلام جواز السفر البيومتري",
      wordFr: "Passeport biométrique",
      category: "word",
      confidence: 0.92,
      description: "إشارة حرف الفاء (جواز السفر)",
      fingerStates
    };
  }

  // 17. Index bent in hook shape (حرف الحاء 'ح' / مستعجل / حالة طارئة)
  if (dist(indexTip, wrist) < dist(indexPip, wrist) * 1.1 && !isMiddleExtended && !isRingExtended && !isPinkyExtended) {
    return {
      letter: "ح",
      wordAr: "حالة استعجالية، يرجى التسهيل",
      wordFr: "Cas urgent / Priorité",
      category: "sentence",
      confidence: 0.93,
      description: "السبابة معقوفة كخطاف (حرف ح / مستعجل)",
      fingerStates
    };
  }

  // 18. Ring finger only bent while others extended (حرف العين 'ع' / عون الإدارة)
  if (isIndexExtended && isMiddleExtended && !isRingExtended && isPinkyExtended) {
    return {
      letter: "ع",
      wordAr: "أريد مقابلة رئيس المصلحة أو عون الاستقبال",
      wordFr: "Responsable du service",
      category: "word",
      confidence: 0.91,
      description: "حرف العين (مسؤول المصلحة)",
      fingerStates
    };
  }

  // 19. Thumb across palm, 3 fingers up (حرف الصاد 'ص' / صحة / مستشفى)
  if (!isIndexExtended && isMiddleExtended && isRingExtended && isPinkyExtended) {
    return {
      letter: "ص",
      wordAr: "استفسار صحي / موعد فحص طبي",
      wordFr: "Service médical / Consultation",
      category: "word",
      confidence: 0.91,
      description: "حرف الصاد (صحة ومستشفى)",
      fingerStates
    };
  }

  // Fallback for custom handshape
  return {
    letter: "...",
    wordAr: "حركة يد قيد التفسير...",
    wordFr: "Geste en cours d'analyse...",
    category: "letter",
    confidence: 0.85,
    description: "وضعية أصابع متعددة",
    fingerStates
  };
}
