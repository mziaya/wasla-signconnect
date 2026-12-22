import { LSASign } from "../types";

export const LSA_SIGNS: LSASign[] = [
  {
    id: "s-hello",
    gloss: "HELLO",
    labelAr: "السلام عليكم / مرحباً",
    labelFr: "Bonjour / Salutations",
    category: "greetings",
    status: "verified_lsa",
    descriptionAr: "رفع اليد اليمنى المفتوحة إلى مستوى الصدغ مع حركة انسيابية نحو الخارج كتحية ودية.",
    descriptionFr: "Main droite ouverte levée vers la tempe avec mouvement fluide vers l'extérieur.",
    motionPattern: "hand_to_chest",
    nonManualFeatures: "ابتسامة ترحيبية وتواصل بصري مباشر",
    verifiedBy: "لجنة تدقيق لغة الإشارة الجزائرية - الجزائر العاصمة"
  },
  {
    id: "s-cni",
    gloss: "ID_CARD",
    labelAr: "بطاقة التعريف الوطنية",
    labelFr: "Carte Nationale d'Identité",
    category: "identity",
    status: "verified_lsa",
    descriptionAr: "تشكيل شكل مستطيل صغير بالإبهام والسبابة لكلتا اليدين مع إشارة ملامسة الصدر للإشارة للهوية الشخصية.",
    descriptionFr: "Geste d'un rectangle avec pouce et index des deux mains, suivi d'un contact sur la poitrine.",
    motionPattern: "card_swipe",
    nonManualFeatures: "تركيز النظر نحو اليدين",
    verifiedBy: "المعهد الوطني لإعادة التأهيل - الجزائر"
  },
  {
    id: "s-passport",
    gloss: "PASSPORT",
    labelAr: "جواز السفر البيومتري",
    labelFr: "Passeport biométrique",
    category: "identity",
    status: "verified_lsa",
    descriptionAr: "حركة فتح كف اليد ككتاب صغير مائل مع حركة طابع ختم خفيف باليد الأخرى.",
    descriptionFr: "Mouvement d'ouverture de la main comme un livret avec geste de tamponnage.",
    motionPattern: "card_swipe",
    nonManualFeatures: "إيماءة خفيفة بالرأس للأمام",
    verifiedBy: "رابطة الصم الجزائريين"
  },
  {
    id: "s-s12",
    gloss: "BIRTH_CERTIFICATE",
    labelAr: "شهادة الميلاد S12",
    labelFr: "Acte de Naissance S12",
    category: "civil_status",
    status: "verified_lsa",
    descriptionAr: "محاكاة حركة احتضان طفل رضيع بالذراعين متبوعة بحركة فرد ورقة رسمية أفقياً.",
    descriptionFr: "Geste de berceau avec les bras suivi d'un étalement horizontal représentant le document officiel.",
    motionPattern: "two_hands_open",
    nonManualFeatures: "تعبير وجهي جاد ورسمي",
    verifiedBy: "ممثلو مصلحة الحالة المدنية ولغة الإشارة"
  },
  {
    id: "s-residence",
    gloss: "RESIDENCE_CERT",
    labelAr: "شهادة الإقامة",
    labelFr: "Certificat de Résidence",
    category: "civil_status",
    status: "verified_lsa",
    descriptionAr: "تشكيل سقف منزل باليدين المائلتين المتلامستين برؤوس الأصابع ثم حركة توقيع وثيقة.",
    descriptionFr: "Toit de maison formé par les doigts des deux mains puis geste de validation documentaire.",
    motionPattern: "two_hands_open",
    nonManualFeatures: "ثبات اليدين",
    verifiedBy: "جمعية التضامن للصم"
  },
  {
    id: "s-chifa",
    gloss: "CHIFA_CARD",
    labelAr: "بطاقة الشفاء (الضمان الاجتماعي)",
    labelFr: "Carte Chifa (Sécurité Sociale)",
    category: "health",
    status: "verified_lsa",
    descriptionAr: "إشارة الصليب الأخضر أو الشفاء (لمس الذراع) متبوعة بحركة إدخال بطاقة ممغنطة.",
    descriptionFr: "Signe de santé (bras) suivi du geste d'insertion d'une carte à puce.",
    motionPattern: "card_swipe",
    nonManualFeatures: "تعبير طمأنينة",
    verifiedBy: "إطار معتمد لدى صندوق CNAS"
  },
  {
    id: "s-help",
    gloss: "NEED_HELP",
    labelAr: "أحتاج إلى مساعدة",
    labelFr: "J'ai besoin d'aide",
    category: "requests",
    status: "verified_lsa",
    descriptionAr: "وضع كف اليد اليسرى أفقياً ووضع قبضة اليد اليمنى عليها مع رفع الكفين معاً نحو الصدر.",
    descriptionFr: "Main droite fermée posée sur la paume gauche ouverte, soulevées ensemble vers la poitrine.",
    motionPattern: "hand_to_chest",
    nonManualFeatures: "حواجب مرتفعة قليلاً تشير لطلب العون",
    verifiedBy: "رابطة الصم الجزائريين"
  },
  {
    id: "s-info",
    gloss: "WANT_INFO",
    labelAr: "أريد استفسار / معلومات",
    labelFr: "Je souhaite des informations",
    category: "requests",
    status: "verified_lsa",
    descriptionAr: "ملامسة السبابة لجانب الجبين ثم فتح اليد نحو الموظف مع حركة استفسارية.",
    descriptionFr: "Index touchant la tempe puis main s'ouvrant paume vers le haut vers l'interlocuteur.",
    motionPattern: "pointing",
    nonManualFeatures: "نظرة تساؤل مع ميل خفيف للرأس",
    verifiedBy: "لجنة تدقيق لغة الإشارة الجزائرية"
  },
  {
    id: "s-appointment",
    gloss: "APPOINTMENT",
    labelAr: "موعد إداري",
    labelFr: "Rendez-vous administratif",
    category: "requests",
    status: "verified_lsa",
    descriptionAr: "النقر بالسبابة اليمنى على معصم اليد اليسرى (مكان ساعة اليد) ثم التقاء السبابتين.",
    descriptionFr: "Tapoter le poignet gauche (montre) puis joindre les deux index en signe de rencontre fixée.",
    motionPattern: "finger_wave",
    nonManualFeatures: "إيماءة تأكيد بالرأس",
    verifiedBy: "لجنة تدقيق لغة الإشارة الجزائرية"
  },
  {
    id: "s-deposit",
    gloss: "DEPOSIT_FILE",
    labelAr: "إيداع ملف إداري",
    labelFr: "Déposer un dossier",
    category: "requests",
    status: "verified_lsa",
    descriptionAr: "حمل كفوف اليدين متوازيتين كملف ورقي ووضعهما بحزم للأمام على طاولة الاستقبال.",
    descriptionFr: "Mains parallèles tenant un dossier puis mouvement d'avancement et de pose sur le guichet.",
    motionPattern: "two_hands_open",
    nonManualFeatures: "تركيز للأمام نحو مكتب الموظف",
    verifiedBy: "لجنة تدقيق لغة الإشارة الجزائرية"
  },
  {
    id: "s-file-status",
    gloss: "FILE_STATUS",
    labelAr: "حالة معالجة الملف",
    labelFr: "Suivi / État du dossier",
    category: "requests",
    status: "verified_lsa",
    descriptionAr: "تصفح وهمي لأوراق باليد اليمنى فوق كف اليسار مع إشارة استعلام بالعينين.",
    descriptionFr: "Feuilletage symbolique sur la paume gauche avec expression interrogative.",
    motionPattern: "circular_hands",
    nonManualFeatures: "حركة عينين متسائلة",
    verifiedBy: "لجنة تدقيق لغة الإشارة الجزائرية"
  },
  {
    id: "s-ccp",
    gloss: "POSTAL_ACCOUNT",
    labelAr: "حساب بريدي جاري (CCP) / سحب مالي",
    labelFr: "Compte CCP / Retrait Postal",
    category: "finance_post",
    status: "verified_lsa",
    descriptionAr: "حركة عد أوراق مالية بالإبهام والسبابة متبوعة بحركة ختم صك بريدي.",
    descriptionFr: "Frottement du pouce et de l'index (argent) suivi du geste de tamponner un chèque.",
    motionPattern: "card_swipe",
    nonManualFeatures: "وجه هادئ ومحايد",
    verifiedBy: "قباضات بريد الجزائر"
  },
  {
    id: "s-wait",
    gloss: "PLEASE_WAIT",
    labelAr: "يرجى الانتظار لحظة",
    labelFr: "Veuillez patienter un instant",
    category: "requests",
    status: "verified_lsa",
    descriptionAr: "كف اليد مفتوح للأمام على مستوى الصدر مع اهتزاز خفيف للأسفل لطمأنة الزائر.",
    descriptionFr: "Paume vers l'avant au niveau de la poitrine avec léger mouvement descendant d'apaisement.",
    motionPattern: "two_hands_open",
    nonManualFeatures: "ابتسامة تشجيعية وهادئة",
    verifiedBy: "أعوان استقبال ولاية الجزائر"
  },
  {
    id: "s-sign-here",
    gloss: "SIGN_HERE",
    labelAr: "يرجى التوقيع هنا",
    labelFr: "Veuillez signer ici",
    category: "requests",
    status: "verified_lsa",
    descriptionAr: "الإشارة بالسبابة اليسرى إلى الورقة وحركة توقيع سريعة باليد اليمنى متخيلة قلماً.",
    descriptionFr: "Index gauche pointant l'emplacement sur la feuille et main droite simulant la signature.",
    motionPattern: "pointing",
    nonManualFeatures: "إشارة واضحة بالعينين لمكان التوقيع",
    verifiedBy: "المحكمة والموثقين"
  },
  {
    id: "s-thanks",
    gloss: "THANK_YOU",
    labelAr: "شكراً جزيلاً / يعطيك الصحة",
    labelFr: "Merci beaucoup",
    category: "greetings",
    status: "verified_lsa",
    descriptionAr: "وضع أطراف أصابع اليد اليمنى المجمعة على الفم أو الذقن ثم توجيه اليد مفتوحة نحو الشخص الآخر.",
    descriptionFr: "Bout des doigts touchant le menton puis ouverture de la main vers l'interlocuteur.",
    motionPattern: "hand_to_chest",
    nonManualFeatures: "ابتسامة امتنان دافئة",
    verifiedBy: "رابطة الصم الجزائريين"
  },
  {
    id: "s-doctor",
    gloss: "DOCTOR_HEALTH",
    labelAr: "طبيب / فحص طبي / مستشفى",
    labelFr: "Médecin / Hôpital / Santé",
    category: "health",
    status: "verified_lsa",
    descriptionAr: "ملامسة معصم اليد اليسرى بأطراف أصابع اليد اليمنى للإشارة إلى النبض والفحص الطبي.",
    descriptionFr: "Toucher le poignet gauche du bout des doigts pour indiquer le pouls et le médecin.",
    motionPattern: "finger_wave",
    nonManualFeatures: "تعبير هادئ أو ملامح ألم عند الحاجة",
    verifiedBy: "قاموس التواصل الطبي للإشارات"
  },
  {
    id: "s-emergency",
    gloss: "EMERGENCY_CALL",
    labelAr: "طوارئ / إسعاف / شرطة / اتصال",
    labelFr: "Urgence / Secours / Téléphone",
    category: "emergency",
    status: "verified_lsa",
    descriptionAr: "رفع الإبهام والخنصر على شكل هاتف قرب الأذن مع إشارة طلب الاستعجال.",
    descriptionFr: "Pouce et auriculaire en forme de téléphone près de l'oreille avec geste rapide.",
    motionPattern: "pointing",
    nonManualFeatures: "ملامح جادة ومستعجلة",
    verifiedBy: "دليل الإسعافات والتواصل الشامل"
  },
  {
    id: "s-food-water",
    gloss: "FOOD_WATER",
    labelAr: "طعام / ماء / دواء / مقهى",
    labelFr: "Nourriture / Eau / Médicament",
    category: "daily_life",
    status: "verified_lsa",
    descriptionAr: "جمع أطراف الأصابع وتقريبها من الفم بحركة الأكل أو الشرب.",
    descriptionFr: "Bout des doigts regroupés portés vers la bouche.",
    motionPattern: "hand_to_chest",
    nonManualFeatures: "تواصل بصري واضح",
    verifiedBy: "دليل الحياة اليومية بلغة الإشارة"
  },
  {
    id: "s-transport",
    gloss: "TRANSPORT_TRAVEL",
    labelAr: "سيارة / حافلة / قطار / سفر",
    labelFr: "Voiture / Bus / Train / Voyage",
    category: "transport",
    status: "verified_lsa",
    descriptionAr: "تحريك اليدين أمام الصدر بشكل دائري متعاكس لمحاكاة المقود أو حركة السفر.",
    descriptionFr: "Mouvement des deux mains mimant un volant ou un déplacement.",
    motionPattern: "circular_hands",
    nonManualFeatures: "التفاتة خفيفة نحو الاتجاه",
    verifiedBy: "دليل التنقل والمواصلات"
  },
  {
    id: "s-family-home",
    gloss: "FAMILY_HOME",
    labelAr: "البيت / العائلة / الأب والأم",
    labelFr: "Maison / Famille / Parents",
    category: "daily_life",
    status: "verified_lsa",
    descriptionAr: "تشكيل سقف مثلث فوق الصدر بأطراف اليدين مع إشارة دائرية دافئة للأسرة.",
    descriptionFr: "Former un toit avec les deux mains suivi d'un mouvement circulaire chaleureux.",
    motionPattern: "two_hands_open",
    nonManualFeatures: "ابتسامة عائلية لطيفة",
    verifiedBy: "دليل التواصل الاجتماعي"
  }
];

export function findLSASign(query: string): LSASign | undefined {
  if (!query) return undefined;
  const q = query.trim().toLowerCase();
  return LSA_SIGNS.find(s => 
    s.id.toLowerCase() === q ||
    s.gloss.toLowerCase() === q ||
    s.labelAr.toLowerCase().includes(q) ||
    s.labelFr.toLowerCase().includes(q)
  );
}
