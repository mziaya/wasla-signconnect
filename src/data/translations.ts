export interface Translations {
  appName: string;
  appTagline: string;
  brandSub: string;
  nav: {
    home: string;
    dashboard: string;
    signToText: string;
    textToSign: string;
    liveConversation: string;
    quickBoard: string;
    settings: string;
    installApp: string;
    installed: string;
  };
  hero: {
    badge: string;
    title: string;
    highlight: string;
    description: string;
    startBtn: string;
    exploreBtn: string;
    twoWayTitle: string;
    twoWayDesc: string;
    algerianInstitutions: string;
  };
  features: {
    title: string;
    subtitle: string;
    f1Title: string;
    f1Desc: string;
    f2Title: string;
    f2Desc: string;
    f3Title: string;
    f3Desc: string;
    f4Title: string;
    f4Desc: string;
  };
  howItWorks: {
    title: string;
    step1: string;
    step1Desc: string;
    step2: string;
    step2Desc: string;
    step3: string;
    step3Desc: string;
    step4: string;
    step4Desc: string;
  };
  lsaNotice: {
    title: string;
    desc: string;
    pill: string;
  };
  dashboard: {
    welcome: string;
    desc: string;
    statusSection: string;
    cameraReady: string;
    modelStatus: string;
    pwaStatus: string;
    quickStats: string;
    recentActions: string;
    startSession: string;
  };
  signToText: {
    title: string;
    desc: string;
    cameraPrompt: string;
    enableCam: string;
    stopCam: string;
    startRecognition: string;
    stopRecognition: string;
    modelUnconfigured: string;
    simulationNotice: string;
    demoToggle: string;
    transcriptLabel: string;
    noGestureYet: string;
    clearTranscript: string;
    sendToChat: string;
    speakVoice: string;
  };
  textToSign: {
    title: string;
    desc: string;
    inputPlaceholder: string;
    generateSigns: string;
    replay: string;
    speed: string;
    cameraAngle: string;
    front: string;
    angled: string;
    handsFocus: string;
    noAnimationFound: string;
    verifiedLSA: string;
    quickFill: string;
  };
  liveConversation: {
    title: string;
    desc: string;
    deafCitizenSide: string;
    employeeSide: string;
    typeEmployeeResponse: string;
    sendBtn: string;
    clearHistory: string;
    exportTranscript: string;
    emptyLedger: string;
  };
  quickBoard: {
    title: string;
    desc: string;
    allCategories: string;
    documents: string;
    requests: string;
    employeeQuick: string;
    addToConversation: string;
    speakPhrase: string;
    previewSign: string;
  };
  settings: {
    title: string;
    language: string;
    arabic: string;
    french: string;
    contrast: string;
    normalTheme: string;
    highContrastTheme: string;
    fontSize: string;
    normal: string;
    large: string;
    xlarge: string;
    backendConfig: string;
    apiUrl: string;
    testConnection: string;
    privacyTitle: string;
    privacyDesc: string;
    clearStorage: string;
    dictionaryBrowser: string;
  };
  accessibility: {
    highContrastOn: string;
    textEnlarged: string;
    privacyPromise: string;
    audioAssistance: string;
  };
}

export const TRANSLATIONS: Record<"ar" | "fr", Translations> = {
  ar: {
    appName: "وصلة — SignConnect DZ",
    appTagline: "تواصل بلا حواجز في الإدارات والمؤسسات الجزائرية",
    brandSub: "المنصة الذكية للترجمة التفاعلية للغة الإشارة الجزائرية (LSA)",
    nav: {
      home: "الرئيسية",
      dashboard: "لوحة التحكم",
      signToText: "من الإشارة إلى النص",
      textToSign: "من النص إلى الإشارة",
      liveConversation: "محادثة مباشرة",
      quickBoard: "لوحة التواصل السريع",
      settings: "الإعدادات",
      installApp: "تثبيت التطبيق (PWA)",
      installed: "مثبت كـ تطبيق"
    },
    hero: {
      badge: "تطبيق ويب تقدمي (PWA) للإدارات الجزائرية",
      title: "تواصل بلا حواجز",
      highlight: "لغة الإشارة في خدمة الجميع",
      description: "مساعد ذكي يربط المواطنين الصم بالموظفين في البلديات، الدوائر، مراكز البريد، والمستشفيات عبر الذكاء الاصطناعي والتجسيد الثلاثي الأبعاد.",
      startBtn: "بدء التواصل المباشر",
      exploreBtn: "استكشاف الميزات",
      twoWayTitle: "تواصل ثنائي الاتجاه فوري",
      twoWayDesc: "من إشارات الكاميرا إلى نصوص واضحة للموظف، ومن ردود الموظف إلى تجسيد حركي ثلاثي الأبعاد بلغة الإشارة.",
      algerianInstitutions: "مهيأ للاستخدام في مكاتب الاستقبال الرسمية بالجزائر"
    },
    features: {
      title: "حل متكامل صُمم لواقع المؤسسات الجزائرية",
      subtitle: "أدوات ميسرة تلغي عوائق الفهم وتضمن كرامة واستقلالية المواطن الأصم",
      f1Title: "تتبع معالم اليد والجسد مباشرة",
      f1Desc: "تحليل دقيق لحركات اليدين والأصابع عبر كاميرا الجهاز ومكتبات الرؤية الحاسوبية دون حفظ أي فيديو لحماية الخصوصية.",
      f2Title: "أفاتار ثلاثي الأبعاد متحرك",
      f2Desc: "تجسيد حركي تفاعلي بالـ 3D يعرض الإشارات الإدارية المعتمدة مع تحكم كامل بالسرعة وزاوية الرؤية.",
      f3Title: "لوحة التواصل السريع بالوثائق",
      f3Desc: "بطاقات بصرية ذكية لبطاقة التعريف، شهادة الميلاد S12، الإقامة، جواز السفر، الشفاء وصكوك البريد بنقرة واحدة.",
      f4Title: "نمط شباك الاستقبال المزدوج",
      f4Desc: "واجهة مصممة خصيصاً لشاشات مكاتب الاستقبال تتيح للمواطن والموظف التحاور في آن واحد بسجل موثق."
    },
    howItWorks: {
      title: "كيف تعمل منظومة وصلة؟",
      step1: "1. فتح التطبيق أو تثبيته",
      step1Desc: "يعمل مباشرة عبر المتصفح أو كتطبيق PWA مثبت على حواسيب وأجهزة الاستقبال.",
      step2: "2. قراءة الإشارة أو تحديد الطلب",
      step2Desc: "يقوم المواطن بأداء الإشارة أمام الكاميرا أو باختيار وثيقته من لوحة التواصل السريع.",
      step3: "3. عرض النص الصريح للموظف",
      step3Desc: "يظهر الطلب واضحاً للموظف بالعربية أو الفرنسية مع خيار القراءة الصوتية الفورية.",
      step4: "4. الرد بالأفاتار الإشاري",
      step4Desc: "يكتب الموظف رده ليتحول فوراً إلى حركات إشارية ثلاثية الأبعاد يشاهدها المواطن الأصم."
    },
    lsaNotice: {
      title: "تنويه الأمانة العلمية والذكاء الاصطناعي",
      desc: "احتراماً للغة الإشارة الجزائرية (LSA) ومجتمع الصم، نوضح أن نموذج التعرف الآلي يخضع لبروتوكول تدريب مستمر ولا ندعي التعرف العشوائي دون نموذج مدرب مسبقاً. يمكن تجربة وضع المحاكاة الإدارية أو استخدام لوحة التواصل التفاعلية.",
      pill: "معايير علمية وأخلاقية"
    },
    dashboard: {
      welcome: "مرحباً بك في شباك الاستقبال الذكي — وصلة",
      desc: "لوحة إدارة الجلسات وتسهيل تواصل المواطنين الصم مع أعوان الاستقبال الإداري.",
      statusSection: "حالة العتاد والأنظمة",
      cameraReady: "كاميرا الرؤية الحاسوبية",
      modelStatus: "محرك لغة الإشارة (LSA)",
      pwaStatus: "التشغيل دون إنترنت (PWA)",
      quickStats: "إحصائيات الجلسة الحالية",
      recentActions: "آخر المعاملات المسجلة",
      startSession: "بدء جلسة جديدة"
    },
    signToText: {
      title: "التعرف على لغة الإشارة بالرؤية الحاسوبية",
      desc: "تتبع دقيق لنقاط اليدين (Landmarks) وتحويل الإشارات الحركية إلى نصوص مقروءة للموظف.",
      cameraPrompt: "يرجى السماح بالوصول للكاميرا لبدء التحليل البصري.",
      enableCam: "تشغيل الكاميرا",
      stopCam: "إيقاف الكاميرا",
      startRecognition: "بدء تحليل الإشارات",
      stopRecognition: "إيقاف التحليل",
      modelUnconfigured: "نموذج الذكاء الاصطناعي للغة الإشارة الجزائرية قيد التهيئة البرمجية في الخادم الخلفي. يرجى تفعيل وضع المحاكاة التجريبية أو استخدام لوحة التواصل السريع.",
      simulationNotice: "وضع المحاكاة التوضيحية مفعل: يمكنك تجربة التعرف على الإشارات المعتمدة لأغراض العرض والتأكد من انسيابية النظام.",
      demoToggle: "تفعيل المحاكاة الإدارية للاختبار",
      transcriptLabel: "النص المكتشف للمواطن الأصم:",
      noGestureYet: "بانتظار حركة يد واضحة أمام الكاميرا...",
      clearTranscript: "مسح النص",
      sendToChat: "إرسال إلى المحادثة المباشرة",
      speakVoice: "نطق صوتي للموظف"
    },
    textToSign: {
      title: "تحويل النص إلى إشارات ثلاثية الأبعاد",
      desc: "أدخل نص الرد أو التوجيه الإداري ليشاهده المواطن عبر أفاتار تفاعلي ثلاثي الأبعاد.",
      inputPlaceholder: "اكتب رسالتك للمواطن (مثال: يرجى تقديم بطاقة التعريف الوطنية)...",
      generateSigns: "عرض بلغة الإشارة",
      replay: "إعادة الحركة",
      speed: "سرعة العرض:",
      cameraAngle: "زاوية الكاميرا:",
      front: "أمامي",
      angled: "جانبي مائل",
      handsFocus: "تركيز اليدين",
      noAnimationFound: "لم يتم العثور على تسلسل حركي معتمد لهذه الجملة بدقة. تم تفعيل التفسير البديل المساعد.",
      verifiedLSA: "إشارة جزائرية معتمدة",
      quickFill: "جمل إدارية جاهزة للاستخدام السريع:"
    },
    liveConversation: {
      title: "شباك المحادثة التفاعلي المباشر",
      desc: "واجهة متزامنة ثنائية للمواطن الأصم وعون الاستقبال تضمن استمرارية وتوثيق الحوار.",
      deafCitizenSide: "جانب المواطن الأصم (إشارة ← نص)",
      employeeSide: "جانب موظف الاستقبال (نص ← إشارة)",
      typeEmployeeResponse: "اكتب ردك أو اختر توجيهاً سريعاً...",
      sendBtn: "إرسال الرد",
      clearHistory: "مسح سجل الجلسة",
      exportTranscript: "طباعة / حفظ محضر الجلسة",
      emptyLedger: "لا توجد رسائل متبادلة بعد. ابدأ باختيار طلب أو أداء إشارة أمام الكاميرا."
    },
    quickBoard: {
      title: "لوحة التواصل السريع (Visual Board)",
      desc: "اختيار فوري للطلبات والوثائق الأكثر تداولاً في الإدارات الجزائرية دون الحاجة للكتابة الطويلة.",
      allCategories: "جميع الفئات",
      documents: "الوثائق الرسمية",
      requests: "الطلبات والاستفسارات",
      employeeQuick: "ردود الموظف الشائعة",
      addToConversation: "إرسال إلى المحادثة",
      speakPhrase: "قراءة صوتية",
      previewSign: "مشاهدة الإشارة (3D)"
    },
    settings: {
      title: "إعدادات النظام وإمكانية الوصول",
      language: "لغة الواجهة",
      arabic: "العربية (RTL)",
      french: "Français (LTR)",
      contrast: "التباين البصري",
      normalTheme: "الوضع الليلي الاحترافي",
      highContrastTheme: "وضع التباين العالي (Accessible)",
      fontSize: "حجم الخط والنصوص",
      normal: "عادي (100%)",
      large: "كبير (125%)",
      xlarge: "كبير جداً (150%)",
      backendConfig: "ربط خادم الذكاء الاصطناعي (FastAPI)",
      apiUrl: "عنوان خادم التعرف المحلي:",
      testConnection: "فحص اتصال الخادم",
      privacyTitle: "سياسة الخصوصية وحماية البيانات",
      privacyDesc: "لا يتم تسجيل أو تخزين بث الفيديو على أي خادم خارجي. المعالجة البصرية محلية وجميع سجلات المحادثة تخزن محلياً في جهازك وتزول عند مسح الجلسة.",
      clearStorage: "مسح البيانات المخزنة محلياً",
      dictionaryBrowser: "استعراض قاموس لغة الإشارة الجزائرية (LSA)"
    },
    accessibility: {
      highContrastOn: "تم تفعيل التباين العالي",
      textEnlarged: "تم تكبير النصوص",
      privacyPromise: "معالجة محلية آمنة 100%",
      audioAssistance: "دعم القراءة الصوتية النشط"
    }
  },
  fr: {
    appName: "Wasla — SignConnect DZ",
    appTagline: "Communication sans barrières dans les administrations algériennes",
    brandSub: "Plateforme intelligente de traduction interactive en Langue des Signes Algérienne (LSA)",
    nav: {
      home: "Accueil",
      dashboard: "Tableau de bord",
      signToText: "Signe vers Texte",
      textToSign: "Texte vers Signe",
      liveConversation: "Conversation directe",
      quickBoard: "Tableau rapide",
      settings: "Paramètres",
      installApp: "Installer l'application (PWA)",
      installed: "Application installée"
    },
    hero: {
      badge: "Application Web Progressive (PWA) pour les administrations",
      title: "Communication Sans Barrières",
      highlight: "La langue des signes accessible à tous",
      description: "Assistant intelligent connectant les citoyens sourds et les agents d'accueil dans les mairies, daïras, bureaux de poste et hôpitaux grâce à l'IA et à l'avatar 3D.",
      startBtn: "Démarrer la communication",
      exploreBtn: "Découvrir les fonctionnalités",
      twoWayTitle: "Communication bidirectionnelle instantanée",
      twoWayDesc: "De la caméra aux textes lisibles pour l'employé, et des réponses de l'employé aux gestes 3D en langue des signes.",
      algerianInstitutions: "Adapté pour les guichets d'accueil officiels en Algérie"
    },
    features: {
      title: "Une solution adaptée aux institutions algériennes",
      subtitle: "Des outils accessibles garantissant l'autonomie et la dignité de chaque citoyen",
      f1Title: "Suivi direct des repères de la main",
      f1Desc: "Détection en temps réel des 21 repères des mains via la caméra locale sans enregistrement de vidéo pour préserver la vie privée.",
      f2Title: "Avatar 3D articulé et expressif",
      f2Desc: "Animation gestuelle interactive en Three.js reproduisant les signes administratifs avec contrôle de vitesse et d'angle de vue.",
      f3Title: "Tableau visuel administratif",
      f3Desc: "Sélection rapide des démarches clés : CNI, Acte S12, Résidence, Passeport biométrique, Carte Chifa et retraits CCP.",
      f4Title: "Mode guichet bilatéral",
      f4Desc: "Interface conçue pour les comptoirs d'accueil permettant au citoyen et à l'agent d'échanger avec historique traçable."
    },
    howItWorks: {
      title: "Comment fonctionne Wasla ?",
      step1: "1. Ouvrir ou installer l'application",
      step1Desc: "Accessible via navigateur ou installable comme application de bureau indépendante.",
      step2: "2. Signer ou choisir une démarche",
      step2Desc: "Le citoyen signe devant la caméra ou clique sur une demande du tableau rapide.",
      step3: "3. Affichage textuel pour l'agent",
      step3Desc: "Le message apparaît instantanément en clair avec synthèse vocale optionnelle.",
      step4: "4. Réponse animée en signes",
      step4Desc: "L'agent saisit sa réponse qui est immédiatement traduite en gestes 3D."
    },
    lsaNotice: {
      title: "Engagement éthique et rigueur IA",
      desc: "Par respect pour la Langue des Signes Algérienne (LSA) et la communauté des sourds, nous n'inventons pas de fausses prédictions sans modèle entraîné. Vous pouvez explorer le mode de démonstration administrative ou utiliser le tableau visuel vérifié.",
      pill: "Transparence & Déontologie"
    },
    dashboard: {
      welcome: "Bienvenue au guichet d'accueil intelligent — Wasla",
      desc: "Gestion des sessions et facilitation des échanges avec les usagers sourds.",
      statusSection: "État du matériel et des services",
      cameraReady: "Caméra de vision par ordinateur",
      modelStatus: "Moteur Langue des Signes (LSA)",
      pwaStatus: "Disponibilité hors-ligne (PWA)",
      quickStats: "Statistiques de la session",
      recentActions: "Dernières démarches traitées",
      startSession: "Nouvelle session"
    },
    signToText: {
      title: "Reconnaissance des signes par vision par ordinateur",
      desc: "Détection des repères de la main et conversion des gestes en texte lisible pour l'agent.",
      cameraPrompt: "Veuillez autoriser l'accès à la caméra pour démarrer l'analyse visuelle.",
      enableCam: "Activer la caméra",
      stopCam: "Arrêter la caméra",
      startRecognition: "Démarrer l'analyse",
      stopRecognition: "Arrêter l'analyse",
      modelUnconfigured: "Le modèle IA de reconnaissance LSA est en cours d'intégration sur le serveur FastAPI. Veuillez utiliser le mode démonstration ou le tableau rapide.",
      simulationNotice: "Mode simulation activé : démonstration fluide des signes administratifs validés.",
      demoToggle: "Activer la simulation administrative de test",
      transcriptLabel: "Texte détecté pour le citoyen :",
      noGestureYet: "En attente d'un geste net face à la caméra...",
      clearTranscript: "Effacer le texte",
      sendToChat: "Transférer à la conversation",
      speakVoice: "Lecture audio pour l'agent"
    },
    textToSign: {
      title: "Traduction de texte vers l'avatar 3D",
      desc: "Saisissez la réponse administrative pour l'animer sous forme de gestes en langue des signes.",
      inputPlaceholder: "Saisissez votre réponse (ex : Veuillez présenter votre carte d'identité)...",
      generateSigns: "Traduire en signes",
      replay: "Rejouer l'animation",
      speed: "Vitesse d'animation :",
      cameraAngle: "Angle de vue :",
      front: "Face",
      angled: "Trois-quarts",
      handsFocus: "Focus mains",
      noAnimationFound: "Aucune séquence officielle n'est encore enregistrée pour cette phrase exacte. Affichage de la transcription de secours.",
      verifiedLSA: "Signe LSA vérifié",
      quickFill: "Phrases administratives fréquentes :"
    },
    liveConversation: {
      title: "Guichet d'échange direct",
      desc: "Interface bilatérale synchronisée pour le citoyen sourd et l'agent de guichet.",
      deafCitizenSide: "Côté Citoyen Sourd (Signes → Texte)",
      employeeSide: "Côté Agent d'Accueil (Texte → Signes)",
      typeEmployeeResponse: "Tapez votre réponse ou choisissez un raccourci...",
      sendBtn: "Envoyer la réponse",
      clearHistory: "Effacer la session",
      exportTranscript: "Imprimer / Exporter le relevé",
      emptyLedger: "Aucun message pour le moment. Démarrez en sélectionnant une requête."
    },
    quickBoard: {
      title: "Tableau de communication rapide",
      desc: "Sélection immédiate des demandes et démarches les plus courantes sans saisie clavier fastidieuse.",
      allCategories: "Toutes les catégories",
      documents: "Documents administratifs",
      requests: "Demandes et réclamations",
      employeeQuick: "Réponses fréquentes de l'agent",
      addToConversation: "Ajouter à la conversation",
      speakPhrase: "Écouter la phrase",
      previewSign: "Voir le signe (3D)"
    },
    settings: {
      title: "Paramètres et Accessibilité",
      language: "Langue de l'interface",
      arabic: "العربية (RTL)",
      french: "Français (LTR)",
      contrast: "Contraste visuel",
      normalTheme: "Thème sombre professionnel",
      highContrastTheme: "Mode contraste élevé (Accessible)",
      fontSize: "Taille du texte",
      normal: "Standard (100%)",
      large: "Grand (125%)",
      xlarge: "Très grand (150%)",
      backendConfig: "Connexion au serveur IA (FastAPI)",
      apiUrl: "URL du backend local :",
      testConnection: "Tester la connexion",
      privacyTitle: "Confidentialité et protection des données",
      privacyDesc: "Aucune vidéo de la caméra n'est transmise ni stockée sur des serveurs distants. Les repères visuels sont traités localement.",
      clearStorage: "Purger les données locales",
      dictionaryBrowser: "Consulter le dictionnaire LSA"
    },
    accessibility: {
      highContrastOn: "Contraste élevé activé",
      textEnlarged: "Texte agrandi",
      privacyPromise: "Traitement 100% local et sécurisé",
      audioAssistance: "Assistance vocale active"
    }
  }
};
