import { QuickPhrase } from "../types";

export const QUICK_PHRASES: QuickPhrase[] = [
  // Administrative Documents
  {
    id: "doc-cni",
    category: "documents",
    textAr: "أحتاج إلى استخراج أو تجديد بطاقة التعريف الوطنية",
    textFr: "Je souhaite obtenir ou renouveler ma Carte Nationale d'Identité",
    iconName: "CreditCard",
    signId: "s-cni",
    adminSector: "daira"
  },
  {
    id: "doc-s12",
    category: "documents",
    textAr: "أريد استخراج شهادة الميلاد الخاصة (S12)",
    textFr: "Je souhaite retirer un acte de naissance spécial (S12)",
    iconName: "FileText",
    signId: "s-s12",
    adminSector: "baladiya"
  },
  {
    id: "doc-residence",
    category: "documents",
    textAr: "أريد استخراج شهادة الإقامة",
    textFr: "Je souhaite obtenir un certificat de résidence",
    iconName: "Home",
    signId: "s-residence",
    adminSector: "baladiya"
  },
  {
    id: "doc-passport",
    category: "documents",
    textAr: "أريد إيداع أو استلام جواز السفر البيومتري",
    textFr: "Je souhaite déposer ou récupérer mon passeport biométrique",
    iconName: "BookOpen",
    signId: "s-passport",
    adminSector: "daira"
  },
  {
    id: "doc-chifa",
    category: "documents",
    textAr: "لدي استفسار أو تجديد لبطاقة الشفاء للضمان الاجتماعي",
    textFr: "Demande concernant ma carte Chifa (Sécurité Sociale)",
    iconName: "HeartPulse",
    signId: "s-chifa",
    adminSector: "cnas"
  },
  {
    id: "doc-ccp",
    category: "documents",
    textAr: "أريد سحب أموال أو دفتر صكوك بريدية (بريد الجزائر)",
    textFr: "Retrait d'argent ou commande de carnet de chèques (Algérie Poste)",
    iconName: "Coins",
    signId: "s-ccp",
    adminSector: "poste"
  },

  // Citizen Requests
  {
    id: "req-help",
    category: "requests",
    textAr: "أنا أصم، أحتاج إلى مساعدة في فهم الإجراءات وملء الاستمارة",
    textFr: "Je suis sourd, j'ai besoin d'aide pour remplir le formulaire",
    iconName: "HelpCircle",
    signId: "s-help",
    adminSector: "general"
  },
  {
    id: "req-info",
    category: "requests",
    textAr: "أريد معرفة قائمة الوثائق والملف المطلوب لهذه المعاملة",
    textFr: "Je souhaite connaître les pièces requises pour ce dossier",
    iconName: "Info",
    signId: "s-info",
    adminSector: "general"
  },
  {
    id: "req-appointment",
    category: "requests",
    textAr: "لدي موعد محجوز مسبقاً لدى هذه المصلحة",
    textFr: "J'ai un rendez-vous réservé auprès de ce service",
    iconName: "CalendarCheck",
    signId: "s-appointment",
    adminSector: "general"
  },
  {
    id: "req-deposit",
    category: "requests",
    textAr: "أريد تسليم وإيداع ملفي الإداري",
    textFr: "Je souhaite déposer mon dossier administratif complet",
    iconName: "UploadCloud",
    signId: "s-deposit",
    adminSector: "general"
  },
  {
    id: "req-status",
    category: "requests",
    textAr: "أريد معرفة هل أصبح ملفي أو وثيقتي جاهزة للاستلام؟",
    textFr: "Mon dossier ou mon document est-il prêt à être retiré ?",
    iconName: "Search",
    signId: "s-file-status",
    adminSector: "general"
  },

  // Employee Common Responses
  {
    id: "emp-welcome",
    category: "employee_responses",
    textAr: "مرحباً بك في مصلحتنا، كيف يمكنني مساعدتك اليوم؟",
    textFr: "Bienvenue dans notre service, comment puis-je vous aider ?",
    iconName: "Smile",
    signId: "s-hello",
    adminSector: "general"
  },
  {
    id: "emp-cni",
    category: "employee_responses",
    textAr: "من فضلك، قدّم لي بطاقة تعريفك الوطنية",
    textFr: "Veuillez me présenter votre carte nationale d'identité",
    iconName: "CreditCard",
    signId: "s-cni",
    adminSector: "general"
  },
  {
    id: "emp-wait",
    category: "employee_responses",
    textAr: "يرجى الانتظار لحظة في قاعة الاستقبال، طلبك قيد المعالجة",
    textFr: "Veuillez patienter un instant, votre demande est en cours",
    iconName: "Clock",
    signId: "s-wait",
    adminSector: "general"
  },
  {
    id: "emp-sign",
    category: "employee_responses",
    textAr: "يرجى التوقيع وبصمة الإصبع في أسفل هذه الوثيقة",
    textFr: "Veuillez apposer votre signature et empreinte au bas de cette page",
    iconName: "PenTool",
    signId: "s-sign-here",
    adminSector: "general"
  },
  {
    id: "emp-ready",
    category: "employee_responses",
    textAr: "وثيقتك الرسمية جاهزة وموقعة، تفضل باستلامها",
    textFr: "Votre document officiel est prêt, voici votre exemplaire",
    iconName: "CheckCircle2",
    signId: "s-thanks",
    adminSector: "general"
  },
  {
    id: "emp-missing",
    category: "employee_responses",
    textAr: "الملف غير مكتمل، تنقص شهادة الإقامة وصورة شمسية",
    textFr: "Dossier incomplet : certificat de résidence et photo manquants",
    iconName: "AlertTriangle",
    signId: "s-residence",
    adminSector: "general"
  },

  // Daily Life, Travel & General Communication
  {
    id: "daily-greeting",
    category: "daily_life",
    textAr: "السلام عليكم، كيف حالك اليوم؟ أتمنى أن تكون بخير",
    textFr: "Bonjour, comment allez-vous aujourd'hui ?",
    iconName: "Smile",
    signId: "s-hello",
    adminSector: "general"
  },
  {
    id: "daily-transport",
    category: "daily_life",
    textAr: "من فضلك، أين توجد محطة الحافلات أو القطار؟",
    textFr: "S'il vous plaît, où se trouve la gare ou l'arrêt de bus ?",
    iconName: "Navigation",
    signId: "s-info",
    adminSector: "general"
  },
  {
    id: "daily-food-water",
    category: "daily_life",
    textAr: "أريد شراء طعام وماء، كم السعر من فضلك؟",
    textFr: "Je voudrais acheter à manger et de l'eau, combien ça coûte ?",
    iconName: "Utensils",
    signId: "s-ccp",
    adminSector: "general"
  },
  {
    id: "daily-phone-family",
    category: "daily_life",
    textAr: "هل يمكنك الاتصال بعائلتي أو إرسال رسالة عبر الهاتف؟",
    textFr: "Pouvez-vous appeler ma famille par téléphone ?",
    iconName: "Phone",
    signId: "s-help",
    adminSector: "general"
  },
  {
    id: "daily-understand",
    category: "daily_life",
    textAr: "أنا أصم، يرجى التحدث ببطء أو الكتابة لأفهمك بوضوح",
    textFr: "Je suis sourd, veuillez parler lentement ou écrire s'il vous plaît",
    iconName: "HelpCircle",
    signId: "s-help",
    adminSector: "general"
  },

  // Health & Emergency
  {
    id: "emg-hospital",
    category: "emergency",
    textAr: "أشعر بألم وأحتاج طبيباً أو التوجه للمستشفى فوراً",
    textFr: "J'ai mal et j'ai besoin d'un médecin ou d'aller à l'hôpital",
    iconName: "HeartPulse",
    signId: "s-chifa",
    adminSector: "hopital"
  },
  {
    id: "emg-pharmacy",
    category: "emergency",
    textAr: "أين توجد أقرب صيدلية لشراء هذا الدواء؟",
    textFr: "Où se trouve la pharmacie la plus proche pour ce médicament ?",
    iconName: "HeartPulse",
    signId: "s-chifa",
    adminSector: "hopital"
  },
  {
    id: "emg-urgent",
    category: "emergency",
    textAr: "حالة طارئة! يرجى طلب الإسعاف أو الشرطة بسرعة",
    textFr: "Urgence ! Veuillez appeler l'ambulance ou la police rapidement",
    iconName: "AlertTriangle",
    signId: "s-help",
    adminSector: "hopital"
  }
];
