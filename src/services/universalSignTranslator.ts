import type { MotionPattern } from '../components/SignAvatar/AvatarCanvas';

export interface SignStep {
  word: string;
  gloss: string;
  pattern: MotionPattern;
  labelAr: string;
  labelFr: string;
  indexInSentence?: number;
  durationSec?: number;
  isFingerspelled?: boolean;
}

export interface LexiconEntry {
  triggers: string[];
  gloss: string;
  pattern: MotionPattern;
  labelAr: string;
  labelFr: string;
  category?: string;
}

/**
 * Normalize Arabic, Darija, and French text for reliable lexicon matching.
 */
export function normalizeSignText(input: string): string {
  return input
    .toLowerCase()
    // Strip Arabic diacritics (tashkeel) and tatweel
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
    // Normalize Alef, Teh Marbuta, Alef Maksura
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    // Normalize common French accents
    .replace(/[àâä]/g, 'a')
    .replace(/[éèêë]/g, 'e')
    .replace(/[îï]/g, 'i')
    .replace(/[ôö]/g, 'o')
    .replace(/[ùûü]/g, 'u')
    .replace(/ç/g, 'c')
    .trim();
}

/**
 * Strip common Arabic proclitics (و, ف, ب, ك, ل, ال) to match root nouns/verbs like "بالسيارة" or "والطبيب".
 */
function getArabicVariants(normToken: string): string[] {
  const variants = [normToken];
  const prefixes = ['وال', 'فال', 'بال', 'كال', 'لل', 'ال', 'و', 'ف', 'ب', 'ل'];
  for (const p of prefixes) {
    if (normToken.startsWith(p) && normToken.length - p.length >= 2) {
      const stripped = normToken.slice(p.length);
      variants.push(stripped);
      if (stripped.startsWith('ال') && stripped.length > 3) {
        variants.push(stripped.slice(2));
      }
    }
  }
  return variants;
}

/**
 * Comprehensive Multi-Domain Algerian & Universal Sign Lexicon:
 * Covers Daily Conversation, Health & Emergency, Family, Food & Home, Transport & Places,
 * Shopping & Money, Emotions & Actions, Time & Weather, Numbers, AND Administrative Services.
 */
export const UNIVERSAL_SIGN_LEXICON: LexiconEntry[] = [
  // ================= 1. GREETINGS & SOCIAL =================
  {
    triggers: ['صباح الخير', 'صباح النور', 'bonjour', 'صباح'],
    gloss: 'GOOD_MORNING',
    pattern: 'sun_rising',
    labelAr: 'صباح الخير',
    labelFr: 'Bonjour'
  },
  {
    triggers: ['مساء الخير', 'مساء النور', 'bonsoir', 'مساء', 'ليلة سعيدة', 'bonne nuit'],
    gloss: 'GOOD_EVENING',
    pattern: 'sun_rising',
    labelAr: 'مساء الخير / ليلة سعيدة',
    labelFr: 'Bonsoir / Bonne nuit'
  },
  {
    triggers: ['السلام عليكم', 'وعليكم السلام', 'سلام', 'مرحبا', 'اهلا وسهلا', 'اهلا', 'bienvenue', 'salut', 'hello', 'coucou'],
    gloss: 'WELCOME_GREETING',
    pattern: 'hand_to_chest',
    labelAr: 'السلام عليكم / مرحباً',
    labelFr: 'Bonjour / Bienvenue'
  },
  {
    triggers: ['مع السلامة', 'بالسلامة', 'الى اللقاء', 'وداعا', 'بسلامة', 'au revoir', 'a bientot', 'bye'],
    gloss: 'GOODBYE',
    pattern: 'wave_bye',
    labelAr: 'مع السلامة / إلى اللقاء',
    labelFr: 'Au revoir'
  },
  {
    triggers: ['كيف حالك', 'واش راك', 'واش راكي', 'كيفاش راك', 'شخبارك', 'لاباس', 'بخير', 'الحمد لله', 'ca va', 'comment allez vous', 'comment vas tu'],
    gloss: 'HOW_ARE_YOU',
    pattern: 'hand_to_chest',
    labelAr: 'كيف حالك؟ / بخير والحمد لله',
    labelFr: 'Comment allez-vous ? / Ça va bien'
  },
  {
    triggers: ['من فضلك', 'لو سمحت', 'رجاء', 'يعيشك', 'تعيش', 's il vous plait', 'svp', 'please'],
    gloss: 'PLEASE',
    pattern: 'hands_pleading',
    labelAr: 'من فضلك / لو سمحت',
    labelFr: "S'il vous plaît"
  },
  {
    triggers: ['يعطيك الصحة', 'شكرا جزيلا', 'شكرا', 'صحيت', 'بارك الله فيك', 'ميرسي', 'merci beaucoup', 'merci'],
    gloss: 'THANK_YOU',
    pattern: 'hand_to_chest',
    labelAr: 'شكراً جزيلاً / يعطيك الصحة',
    labelFr: 'Merci beaucoup'
  },
  {
    triggers: ['اسف', 'عفوا', 'سمحلي', 'اسمحلي', 'معذرة', 'pardon', 'desole', 'excusez moi'],
    gloss: 'SORRY_EXCUSE',
    pattern: 'hands_pleading',
    labelAr: 'آسف / عفواً / المعذرة',
    labelFr: 'Pardon / Désolé'
  },

  // ================= 2. HEALTH & EMERGENCIES =================
  {
    triggers: ['حالة طارئة', 'طوارئ', 'استعجال', 'مستعجل', 'نجدة', 'إسعاف', 'اسعاف', 'خطر', 'urgence', 'ambulance', 'secours', 'danger'],
    gloss: 'EMERGENCY',
    pattern: 'phone_call',
    labelAr: 'طوارئ / إسعاف / حالة مستعجلة',
    labelFr: 'Urgence / Ambulance / Secours'
  },
  {
    triggers: ['مستشفى', 'سبيطار', 'عيادة', 'مركز صحي', 'صحة', 'مصلحة الاستعجالات', 'hopital', 'clinique', 'sante'],
    gloss: 'HOSPITAL_HEALTH',
    pattern: 'roof_home',
    labelAr: 'المستشفى / العيادة الصحية',
    labelFr: 'Hôpital / Centre de santé'
  },
  {
    triggers: ['طبيب', 'دكتور', 'ممرض', 'فحص طبي', 'كشف', 'medecin', 'docteur', 'infirmier', 'consultation'],
    gloss: 'DOCTOR',
    pattern: 'tap_wrist',
    labelAr: 'طبيب / فحص طبي',
    labelFr: 'Médecin / Consultation'
  },
  {
    triggers: ['دواء', 'صيدلية', 'وصفة طبية', 'فارماسي', 'علاج', 'حقنة', 'medicament', 'pharmacie', 'ordonnance', 'traitement'],
    gloss: 'MEDICINE_PHARMACY',
    pattern: 'eat_drink',
    labelAr: 'دواء / صيدلية / علاج',
    labelFr: 'Médicament / Pharmacie'
  },
  {
    triggers: ['مريض', 'الم', 'وجع', 'يؤلمني', 'توجعني', 'صداع', 'حمى', 'جرح', 'مرض', 'malade', 'douleur', 'mal', 'fievre'],
    gloss: 'PAIN_SICK',
    pattern: 'heart_touch',
    labelAr: 'مريض / أشعر بألم',
    labelFr: 'Malade / Douleur'
  },
  {
    triggers: ['شرطة', 'امن', 'حماية مدنية', 'درك', 'نجدة', 'police', 'gendarmerie', 'protection civile', 'pompiers'],
    gloss: 'POLICE_SECURITY',
    pattern: 'open_hand_agent',
    labelAr: 'الشرطة / الأمن / الحماية المدنية',
    labelFr: 'Police / Sécurité / Protection civile'
  },

  // ================= 3. FAMILY & PEOPLE =================
  {
    triggers: ['عائلة', 'اهل', 'اسرة', 'famille', 'proches'],
    gloss: 'FAMILY',
    pattern: 'circular_hands',
    labelAr: 'العائلة / الأهل',
    labelFr: 'Famille'
  },
  {
    triggers: ['امي', 'ام', 'ماما', 'يما', 'والدة', 'maman', 'mere'],
    gloss: 'MOTHER',
    pattern: 'heart_touch',
    labelAr: 'الأم / ماما',
    labelFr: 'Mère / Maman'
  },
  {
    triggers: ['ابي', 'اب', 'بابا', 'والد', 'papa', 'pere'],
    gloss: 'FATHER',
    pattern: 'hand_to_chest',
    labelAr: 'الأب / بابا',
    labelFr: 'Père / Papa'
  },
  {
    triggers: ['اخ', 'اخي', 'اخت', 'اختي', 'frere', 'soeur'],
    gloss: 'SIBLING',
    pattern: 'two_hands_open',
    labelAr: 'الأخ / الأخت',
    labelFr: 'Frère / Sœur'
  },
  {
    triggers: ['ابن', 'ابني', 'بنت', 'بنتي', 'طفل', 'اولاد', 'enfant', 'fils', 'fille', 'bebe'],
    gloss: 'CHILD',
    pattern: 'hand_to_chest',
    labelAr: 'طفل / ابن / بنت',
    labelFr: 'Enfant / Fils / Fille'
  },
  {
    triggers: ['صديق', 'صديقي', 'صاحبي', 'زميل', 'ami', 'collegue'],
    gloss: 'FRIEND',
    pattern: 'hands_pleading',
    labelAr: 'صديق / زميل',
    labelFr: 'Ami / Collègue'
  },
  {
    triggers: ['زوج', 'زوجة', 'زواج', 'mari', 'femme', 'epoux', 'epouse', 'mariage'],
    gloss: 'SPOUSE_MARRIAGE',
    pattern: 'hands_pleading',
    labelAr: 'الزوج / الزوجة / الزواج',
    labelFr: 'Conjoint / Mariage'
  },
  {
    triggers: ['انا', 'المواطن', 'لي', 'عندي', 'moi', 'je', 'citoyen'],
    gloss: 'ME_CITIZEN',
    pattern: 'pointing_self',
    labelAr: 'أنا',
    labelFr: 'Moi / Je'
  },
  {
    triggers: ['انت', 'انتم', 'حضرتك', 'الموظف', 'عون الاستقبال', 'vous', 'tu', 'agent'],
    gloss: 'YOU_AGENT',
    pattern: 'open_hand_agent',
    labelAr: 'أنت / أنتم',
    labelFr: 'Vous / Tu'
  },
  {
    triggers: ['نحن', 'حنا', 'nous', 'on'],
    gloss: 'WE_US',
    pattern: 'circular_hands',
    labelAr: 'نحن',
    labelFr: 'Nous'
  },

  // ================= 4. DAILY LIFE, HOME, FOOD & TECH =================
  {
    triggers: ['بيت', 'منزل', 'دار', 'الدار', 'سكن', 'غرفة', 'maison', 'domicile', 'chambre', 'logement'],
    gloss: 'HOME_HOUSE',
    pattern: 'roof_home',
    labelAr: 'البيت / المنزل',
    labelFr: 'Maison / Domicile'
  },
  {
    triggers: ['ماء', 'شرب', 'اشرب', 'عطشان', 'عصير', 'حليب', 'قهوة', 'شاي', 'eau', 'boire', 'soif', 'cafe', 'the', 'lait'],
    gloss: 'WATER_DRINK',
    pattern: 'eat_drink',
    labelAr: 'ماء / شرب / مشروب',
    labelFr: 'Eau / Boire'
  },
  {
    triggers: ['طعام', 'اكل', 'ناكل', 'جائع', 'جيعان', 'خبز', 'فطور', 'غداء', 'عشاء', 'مطعم', 'manger', 'nourriture', 'faim', 'pain', 'repas', 'restaurant'],
    gloss: 'FOOD_EAT',
    pattern: 'eat_drink',
    labelAr: 'طعام / أكل / جائع',
    labelFr: 'Nourriture / Manger / Faim'
  },
  {
    triggers: ['نوم', 'نام', 'ارقد', 'نعسان', 'راحة', 'تعبان', 'عيا', 'dormir', 'sommeil', 'fatigue', 'repos'],
    gloss: 'SLEEP_TIRED',
    pattern: 'sleep_rest',
    labelAr: 'نوم / راحة / تعبان',
    labelFr: 'Dormir / Repos / Fatigué'
  },
  {
    triggers: ['هاتف', 'تليفون', 'اتصال', 'اتصل', 'مكالمة', 'رقم الهاتف', 'telephone', 'appeler', 'appel', 'numero'],
    gloss: 'PHONE_CALL',
    pattern: 'phone_call',
    labelAr: 'هاتف / اتصال هاتفي',
    labelFr: 'Téléphone / Appeler'
  },
  {
    triggers: ['نقود', 'دراهم', 'مال', 'فلوس', 'سعر', 'ثمن', 'دينار', 'دفع', 'خلص', 'شحال', 'كم', 'argent', 'prix', 'payer', 'combien', 'dinar', 'frais', 'tarif'],
    gloss: 'MONEY_HOW_MUCH',
    pattern: 'rub_money',
    labelAr: 'نقود / كم السعر / الدفع',
    labelFr: 'Argent / Combien / Payer'
  },
  {
    triggers: ['شراء', 'اشتري', 'نشري', 'بيع', 'سوق', 'محل', 'متجر', 'acheter', 'vendre', 'marche', 'magasin', 'boutique'],
    gloss: 'SHOP_BUY',
    pattern: 'sweep_outward',
    labelAr: 'شراء / سوق / محل تجاري',
    labelFr: 'Acheter / Marché / Magasin'
  },

  // ================= 5. TRANSPORT, DIRECTIONS & PLACES =================
  {
    triggers: ['سيارة', 'طوموبيل', 'تاكسي', 'قيادة', 'سياقة', 'voiture', 'taxi', 'auto', 'conduire'],
    gloss: 'CAR_DRIVE',
    pattern: 'drive_steer',
    labelAr: 'سيارة / تاكسي',
    labelFr: 'Voiture / Taxi'
  },
  {
    triggers: ['حافلة', 'كار', 'باص', 'قطار', 'تران', 'ترامواي', 'ميترو', 'طائرة', 'سفر', 'bus', 'train', 'tramway', 'metro', 'avion', 'voyage'],
    gloss: 'PUBLIC_TRANSPORT',
    pattern: 'drive_steer',
    labelAr: 'حافلة / قطار / سفر ومواصلات',
    labelFr: 'Bus / Train / Transport'
  },
  {
    triggers: ['محطة', 'مطار', 'موقف', 'طريق', 'شارع', 'عنوان', 'gare', 'aeroport', 'station', 'route', 'rue', 'adresse'],
    gloss: 'STATION_ROUTE',
    pattern: 'pointing',
    labelAr: 'محطة / طريق / عنوان',
    labelFr: 'Station / Route / Adresse'
  },
  {
    triggers: ['مدرسة', 'جامعة', 'معهد', 'قسم', 'تعليم', 'دراسة', 'ecole', 'universite', 'lycee', 'etude'],
    gloss: 'SCHOOL_UNIVERSITY',
    pattern: 'write_sign',
    labelAr: 'مدرسة / جامعة / دراسة',
    labelFr: 'École / Université / Études'
  },
  {
    triggers: ['مسجد', 'جامع', 'صلاة', 'mosquee', 'priere'],
    gloss: 'MOSQUE',
    pattern: 'hands_pleading',
    labelAr: 'المسجد / الصلاة',
    labelFr: 'Mosquée / Prière'
  },
  {
    triggers: ['بنك', 'مصرف', 'حساب بنكي', 'banque', 'compte bancaire'],
    gloss: 'BANK',
    pattern: 'rub_money',
    labelAr: 'البنك / المصرف',
    labelFr: 'Banque'
  },
  {
    triggers: ['يمين', 'على اليمين', 'droite'],
    gloss: 'DIR_RIGHT',
    pattern: 'pointing',
    labelAr: 'اتجاه اليمين',
    labelFr: 'À droite'
  },
  {
    triggers: ['يسار', 'شمال', 'على اليسار', 'gauche'],
    gloss: 'DIR_LEFT',
    pattern: 'open_hand_agent',
    labelAr: 'اتجاه اليسار',
    labelFr: 'À gauche'
  },
  {
    triggers: ['هنا', 'هنايا', 'امام', 'قدام', 'وراء', 'بعيد', 'قريب', 'ici', 'devant', 'derriere', 'loin', 'pres'],
    gloss: 'LOCATION_HERE',
    pattern: 'pointing',
    labelAr: 'المكان / هنا / قريب',
    labelFr: 'Ici / Direction'
  },

  // ================= 6. EMOTIONS, ACTIONS & COMMUNICATION =================
  {
    triggers: ['احبه', 'احبك', 'حب', 'سعيد', 'فرحان', 'ممتاز', 'جميل', 'رائع', 'aimer', 'aime', 'content', 'heureux', 'bien', 'super'],
    gloss: 'LOVE_HAPPY',
    pattern: 'heart_touch',
    labelAr: 'سعيد / محبة / ممتاز',
    labelFr: 'Heureux / Aimer / Bien'
  },
  {
    triggers: ['حزين', 'زعفان', 'غاضب', 'خائف', 'قلق', 'مشكلة', 'مشكل', 'triste', 'fache', 'peur', 'probleme'],
    gloss: 'SAD_PROBLEM',
    pattern: 'shrug_unknown',
    labelAr: 'حزين / غاضب / مشكلة',
    labelFr: 'Triste / Fâché / Problème'
  },
  {
    triggers: ['فهمت', 'افهم', 'واضح', 'مفهوم', 'compris', 'je comprends', 'clair'],
    gloss: 'UNDERSTAND',
    pattern: 'thumbs_up',
    labelAr: 'فهمت / واضح',
    labelFr: "J'ai compris / Clair"
  },
  {
    triggers: ['لا افهم', 'مافهمتش', 'لم افهم', 'صعب', 'je ne comprends pas', 'difficile'],
    gloss: 'NOT_UNDERSTAND',
    pattern: 'shrug_unknown',
    labelAr: 'لم أفهم / يرجى التوضيح',
    labelFr: 'Je ne comprends pas'
  },
  {
    triggers: ['اصم', 'لغة الاشارة', 'صم', 'اشارة', 'sourd', 'langue des signes', 'signe'],
    gloss: 'DEAF_SIGN_LANG',
    pattern: 'two_hands_open',
    labelAr: 'أصم / لغة الإشارة',
    labelFr: 'Sourd / Langue des signes'
  },
  {
    triggers: ['اريد', 'ابغي', 'نبغي', 'احتاج', 'محتاج', 'لازم', 'je veux', 'besoin', 'voudrais'],
    gloss: 'WANT_NEED',
    pattern: 'hands_pleading',
    labelAr: 'أريد / أحتاج',
    labelFr: 'Je veux / Besoin'
  },
  {
    triggers: ['ساعدني', 'مساعدة', 'عاون', 'عاوني', 'اغاثة', 'aide', 'aider', 'aidez moi'],
    gloss: 'NEED_HELP',
    pattern: 'hand_to_chest',
    labelAr: 'أحتاج مساعدة / عون',
    labelFr: "Besoin d'aide"
  },
  {
    triggers: ['اكتب', 'كتابة', 'اقرا', 'قراءة', 'توقيع', 'وقع', 'امضاء', 'سنيي', 'بصمة', 'ecrire', 'lire', 'signer', 'signature'],
    gloss: 'WRITE_SIGN',
    pattern: 'write_sign',
    labelAr: 'كتابة / قراءة / توقيع',
    labelFr: 'Écrire / Lire / Signer'
  },
  {
    triggers: ['انتظر', 'انتظار', 'اصبر', 'استنى', 'لحظة', 'شوية', 'توقف', 'patienter', 'attendez', 'instant', 'stop'],
    gloss: 'PLEASE_WAIT',
    pattern: 'two_hands_open',
    labelAr: 'يرجى الانتظار لحظة',
    labelFr: 'Veuillez patienter'
  },
  {
    triggers: ['تفضل', 'ادخل', 'تقدم', 'توجه', 'اذهب', 'روح', 'تعال', 'ارواح', 'اجلس', 'entrez', 'allez', 'venez', 'asseyez vous', 'passez'],
    gloss: 'GO_COME_ENTER',
    pattern: 'open_hand_agent',
    labelAr: 'تفضل / توجه / تعال',
    labelFr: 'Allez / Venez / Entrez'
  },
  {
    triggers: ['اعطني', 'مدلي', 'جيب', 'هات', 'تقديم', 'احضر', 'donnez', 'apportez', 'presenter', 'fournir'],
    gloss: 'GIVE_BRING',
    pattern: 'sweep_outward',
    labelAr: 'أعطني / قدّم',
    labelFr: 'Donnez / Présentez'
  },

  // ================= 7. TIME, DAYS & WEATHER =================
  {
    triggers: ['الان', 'دروك', 'حالا', 'maintenant', 'tout de suite'],
    gloss: 'NOW',
    pattern: 'pointing',
    labelAr: 'الآن / حالاً',
    labelFr: 'Maintenant'
  },
  {
    triggers: ['اليوم', 'هاد النهار', 'aujourd hui', 'aujourdhui'],
    gloss: 'TODAY',
    pattern: 'pointing',
    labelAr: 'اليوم',
    labelFr: "Aujourd'hui"
  },
  {
    triggers: ['غدا', 'غدوة', 'بكرة', 'demain'],
    gloss: 'TOMORROW',
    pattern: 'sweep_outward',
    labelAr: 'غداً',
    labelFr: 'Demain'
  },
  {
    triggers: ['امس', 'البارح', 'hier'],
    gloss: 'YESTERDAY',
    pattern: 'hand_to_chest',
    labelAr: 'أمس / البارحة',
    labelFr: 'Hier'
  },
  {
    triggers: ['السبت', 'الاحد', 'الاثنين', 'الثلاثاء', 'الاربعاء', 'الخميس', 'الجمعة', 'اسبوع', 'شهر', 'سنة', 'ساعة', 'دقيقة', 'موعد', 'وقت', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche', 'semaine', 'mois', 'heure', 'rendez vous', 'rdv'],
    gloss: 'TIME_CALENDAR',
    pattern: 'tap_wrist',
    labelAr: 'الوقت / اليوم / الموعد',
    labelFr: 'Temps / Jour / Rendez-vous'
  },
  {
    triggers: ['شمس', 'حار', 'سخون', 'برد', 'مطر', 'شتاء', 'جو', 'طقس', 'soleil', 'chaud', 'froid', 'pluie', 'meteo'],
    gloss: 'WEATHER',
    pattern: 'sun_rising',
    labelAr: 'الطقس / الجو',
    labelFr: 'Météo / Temps'
  },

  // ================= 8. QUESTIONS & DECISIONS =================
  {
    triggers: ['متي', 'وقتاش', 'في اي وقت', 'quand', 'quelle heure'],
    gloss: 'WHEN_TIME',
    pattern: 'tap_wrist',
    labelAr: 'متى؟',
    labelFr: 'Quand ?'
  },
  {
    triggers: ['اين', 'وين', 'وين راه', 'في اي مكان', 'مكان', 'موقع', 'ou'],
    gloss: 'WHERE_LOCATION',
    pattern: 'question_tilt',
    labelAr: 'أين؟',
    labelFr: 'Où ?'
  },
  {
    triggers: ['كيف', 'كيفاش', 'طريقه', 'comment'],
    gloss: 'HOW_METHOD',
    pattern: 'question_tilt',
    labelAr: 'كيف؟',
    labelFr: 'Comment ?'
  },
  {
    triggers: ['لماذا', 'علاش', 'على خاطر', 'quoi', 'ماذا', 'واش', 'من هو', 'شكون', 'هل', 'pourquoi', 'qui', 'est ce que'],
    gloss: 'QUESTION_WHY_WHAT',
    pattern: 'question_tilt',
    labelAr: 'لماذا / ماذا / من؟',
    labelFr: 'Pourquoi / Quoi / Qui ?'
  },
  {
    triggers: ['نعم', 'ايه', 'واه', 'صحيح', 'موافق', 'مقبول', 'جاهز', 'واجد', 'مطابق', 'oui', 'd accord', 'ok', 'pret', 'conforme', 'valide'],
    gloss: 'YES_APPROVED',
    pattern: 'thumbs_up',
    labelAr: 'نعم / جاهز / موافق',
    labelFr: 'Oui / Prêt / Validé'
  },
  {
    triggers: ['لا', 'لالا', 'ماكانش', 'غير مكتمل', 'ناقص', 'مرفوض', 'خطا', 'ممنوع', 'non', 'pas', 'incomplet', 'refuse', 'interdit'],
    gloss: 'NO_INCOMPLETE',
    pattern: 'thumbs_down',
    labelAr: 'لا / ناقص / غير موافق',
    labelFr: 'Non / Incomplet / Refusé'
  },
  {
    triggers: ['لا اعلم', 'لا اعرف', 'معرفتش', 'غير متاكد', 'ربما', 'je ne sais pas', 'peut etre'],
    gloss: 'UNKNOWN',
    pattern: 'shrug_unknown',
    labelAr: 'لا أعلم / غير متأكد',
    labelFr: 'Je ne sais pas'
  },
  {
    triggers: ['جديد', 'طلب جديد', 'اضافة', 'nouveau', 'nouvelle'],
    gloss: 'NEW_REQUEST',
    pattern: 'sweep_outward',
    labelAr: 'جديد / طلب جديد',
    labelFr: 'Nouveau'
  },

  // ================= 9. NUMBERS (0..9 + GUICHET) =================
  {
    triggers: ['شباك رقم 1', 'شباك 1', 'رقم 1', 'واحد', 'guichet 1', 'un', '1'],
    gloss: 'NUM_1',
    pattern: 'num_1',
    labelAr: 'رقم 1',
    labelFr: 'Numéro 1'
  },
  {
    triggers: ['شباك رقم 2', 'شباك 2', 'رقم 2', 'اثنين', 'زوج', 'guichet 2', 'deux', '2'],
    gloss: 'NUM_2',
    pattern: 'num_2',
    labelAr: 'رقم 2',
    labelFr: 'Numéro 2'
  },
  {
    triggers: ['شباك رقم 3', 'شباك 3', 'رقم 3', 'ثلاثه', 'تلاته', 'guichet 3', 'trois', '3'],
    gloss: 'NUM_3',
    pattern: 'num_3',
    labelAr: 'رقم 3',
    labelFr: 'Numéro 3'
  },
  {
    triggers: ['شباك رقم 4', 'شباك 4', 'رقم 4', 'اربعه', 'ربعه', 'guichet 4', 'quatre', '4'],
    gloss: 'NUM_4',
    pattern: 'num_4',
    labelAr: 'رقم 4',
    labelFr: 'Numéro 4'
  },
  {
    triggers: ['شباك رقم 5', 'شباك 5', 'رقم 5', 'خمسه', 'guichet 5', 'cinq', '5'],
    gloss: 'NUM_5',
    pattern: 'num_5',
    labelAr: 'رقم 5',
    labelFr: 'Numéro 5'
  },
  {
    triggers: ['سته', '6', 'سبعه', '7', 'ثمانيه', '8', 'تسعه', '9', 'عشره', '10', 'صفر', '0'],
    gloss: 'NUMBER_SIGN',
    pattern: 'num_5',
    labelAr: 'رقم / عدد',
    labelFr: 'Nombre / Chiffre'
  },

  // ================= 10. PUBLIC ADMINISTRATION & DOCUMENTS =================
  {
    triggers: ['بطاقه التعريف الوطنيه', 'بطاقه التعريف', 'بطاقه بيومتريه', 'كارطه ناسيونال', 'cni', 'carte d identite', 'carte nationale', 'بطاقه'],
    gloss: 'ID_CARD',
    pattern: 'card_swipe',
    labelAr: 'بطاقة التعريف الوطنية',
    labelFr: "Carte Nationale d'Identité"
  },
  {
    triggers: ['جواز السفر البيومتري', 'جواز السفر', 'جواز سفر', 'باسبور', 'passeport', 'جواز'],
    gloss: 'PASSPORT',
    pattern: 'card_swipe',
    labelAr: 'جواز السفر البيومتري',
    labelFr: 'Passeport biométrique'
  },
  {
    triggers: ['شهاده الميلاد s12', 'شهاده الميلاد', 'شهاده ميلاد', 'عقد ميلاد', 's12', 'acte de naissance', 'naissance', 'ميلاد'],
    gloss: 'BIRTH_CERTIFICATE',
    pattern: 'two_hands_open',
    labelAr: 'شهادة الميلاد S12',
    labelFr: 'Acte de Naissance S12'
  },
  {
    triggers: ['شهاده الاقامه', 'بطاقه اقامه', 'سكني', 'residence', 'certificat de residence', 'اقامه'],
    gloss: 'RESIDENCE_CERT',
    pattern: 'roof_home',
    labelAr: 'شهادة الإقامة',
    labelFr: 'Certificat de Résidence'
  },
  {
    triggers: ['بطاقه الشفاء', 'الضمان الاجتماعي', 'كناس', 'كاسنوس', 'chifa', 'carte chifa', 'cnas', 'casnos', 'شفاء'],
    gloss: 'CHIFA_CARD',
    pattern: 'card_swipe',
    labelAr: 'بطاقة الشفاء (الضمان الاجتماعي)',
    labelFr: 'Carte Chifa (CNAS)'
  },
  {
    triggers: ['بريد الجزائر', 'سحب مالي', 'صك بريدي', 'شيك', 'ccp', 'retrait ccp', 'poste', 'بريد'],
    gloss: 'POSTAL_ACCOUNT',
    pattern: 'card_swipe',
    labelAr: 'بريد الجزائر / صك بريدي (CCP)',
    labelFr: 'Algérie Poste / CCP'
  },
  {
    triggers: ['الدائره الاداريه', 'مقر الدائره', 'دائره', 'بلديه', 'ولايه', 'مكتب', 'مصلحه', 'شباك', 'daira', 'baladiya', 'mairie', 'wilaya', 'bureau', 'guichet'],
    gloss: 'ADMIN_OFFICE',
    pattern: 'circular_hands',
    labelAr: 'المصلحة الإدارية / الشباك / البلدية',
    labelFr: 'Administration / Guichet / Mairie'
  },
  {
    triggers: ['محكمه', 'قضاء', 'عداله', 'قانون', 'مرسوم', 'تنظيم', 'tribunal', 'justice', 'loi', 'reglement'],
    gloss: 'COURT_LAW',
    pattern: 'balance_scales',
    labelAr: 'المحكمة / العدالة / القانون',
    labelFr: 'Tribunal / Justice / Loi'
  },
  {
    triggers: ['معامله اداريه', 'ملف عمل', 'معامله', 'ملف', 'دوسي', 'خدمه', 'عمل', 'وثيقه', 'شهاده', 'استماره', 'ورقه', 'dossier', 'demarche', 'travail', 'document', 'formulaire'],
    gloss: 'ADMIN_WORK',
    pattern: 'fist_strike',
    labelAr: 'معاملة / ملف / وثيقة',
    labelFr: 'Démarche / Dossier / Document'
  }
];

// Build fast lookup map of normalized trigger -> LexiconEntry
const LEXICON_LOOKUP = new Map<string, LexiconEntry>();
for (const entry of UNIVERSAL_SIGN_LEXICON) {
  for (const trig of entry.triggers) {
    const normTrig = normalizeSignText(trig);
    if (normTrig && !LEXICON_LOOKUP.has(normTrig)) {
      LEXICON_LOOKUP.set(normTrig, entry);
    }
  }
}

// Grammatical connector particles that don't need tedious letter-by-letter spelling when inside larger sentences
const STOP_CONNECTORS = new Set([
  'في', 'من', 'الي', 'علي', 'عن', 'مع', 'بين', 'حتي', 'ثم', 'او', 'و', 'ان', 'هذا', 'هذه', 'ذلك', 'تلك', 'التي', 'الذي', 'يا', 'ما',
  'de', 'du', 'des', 'la', 'le', 'les', 'un', 'une', 'a', 'au', 'aux', 'en', 'et', 'ou', 'pour', 'par', 'sur', 'dans', 'avec', 'est', 'sont', 'ce', 'cette'
]);

/**
 * Map any Arabic or Latin letter to a distinct, readable 3D Fingerspelling handshape pattern.
 */
function getFingerspellPattern(ch: string): MotionPattern {
  const map: Record<string, MotionPattern> = {
    'ا': 'fs_fist', 'أ': 'fs_fist', 'إ': 'fs_fist', 'آ': 'fs_fist', 'a': 'fs_fist',
    'ب': 'fs_open', 'b': 'fs_open', 'ه': 'fs_open', 'ة': 'fs_open', 'h': 'fs_open',
    'ت': 'fs_horns', 'ث': 'fs_three', 't': 'fs_point',
    'ج': 'fs_pinch', 'ح': 'fs_hook', 'خ': 'fs_hook', 'j': 'fs_hook', 'c': 'fs_hook',
    'د': 'fs_point', 'ذ': 'fs_point', 'd': 'fs_point', 'i': 'fs_pinky',
    'ر': 'fs_two', 'ز': 'fs_two', 'r': 'fs_two', 'v': 'fs_two',
    'س': 'fs_call', 'ش': 'fs_three', 's': 'fs_fist', 'w': 'fs_three',
    'ص': 'fs_three', 'ض': 'fs_three', 'ط': 'fs_point', 'ظ': 'fs_point',
    'ع': 'fs_three', 'غ': 'fs_three', 'e': 'fs_pinch', 'o': 'fs_pinch',
    'ف': 'fs_pinch', 'ق': 'fs_pinch', 'f': 'fs_three', 'p': 'fs_point',
    'ك': 'fs_open', 'k': 'fs_two', 'ل': 'fs_l_shape', 'l': 'fs_l_shape',
    'م': 'fs_pinch', 'm': 'fs_three', 'ن': 'fs_two', 'n': 'fs_two',
    'و': 'fs_pinch', 'u': 'fs_two', 'ي': 'fs_pinky', 'ى': 'fs_pinky', 'y': 'fs_call',
    '0': 'fs_pinch', '1': 'num_1', '2': 'num_2', '3': 'num_3', '4': 'num_4', '5': 'num_5',
    '6': 'fs_three', '7': 'fs_point', '8': 'fs_two', '9': 'fs_hook'
  };
  return map[ch] || 'fs_open';
}

interface TokenSpan {
  raw: string;
  norm: string;
  start: number;
  end: number;
}

function tokenizeSentence(rawText: string): TokenSpan[] {
  const tokens: TokenSpan[] = [];
  const regex = /[\p{L}\p{N}]+/gu;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(rawText)) !== null) {
    tokens.push({
      raw: match[0],
      norm: normalizeSignText(match[0]),
      start: match.index,
      end: match.index + match[0].length
    });
  }
  return tokens;
}

/**
 * Translate ANY sentence (Daily Life, Medical, Emergency, Travel, Names, or Administration)
 * into a chronological sequence of 3D sign language steps + Arabic/Latin Fingerspelling fallback.
 */
export function translateSentenceToSignSequence(
  rawTextInput: string,
  options: { enableFingerspelling?: boolean; maxFingerspelledChars?: number } = {}
): SignStep[] {
  const { enableFingerspelling = true, maxFingerspelledChars = 28 } = options;
  const rawText = (rawTextInput || '').trim();

  if (!rawText) {
    return [{
      word: 'السلام عليكم',
      gloss: 'WELCOME_GREETING',
      pattern: 'hand_to_chest',
      labelAr: 'السلام عليكم / مرحباً بك',
      labelFr: 'Bonjour / Bienvenue',
      durationSec: 2.2
    }];
  }

  const tokens = tokenizeSentence(rawText);
  if (tokens.length === 0) {
    return [{
      word: rawText,
      gloss: 'EXPRESSIVE_SIGN',
      pattern: 'two_hands_open',
      labelAr: rawText,
      labelFr: rawText,
      durationSec: 2.2
    }];
  }

  const steps: SignStep[] = [];
  let fingerspelledBudget = maxFingerspelledChars;
  let i = 0;

  while (i < tokens.length) {
    let matched = false;
    const maxSpan = Math.min(5, tokens.length - i);

    // 1. Greedy multi-word lexicon match (longest span first)
    for (let span = maxSpan; span >= 1; span--) {
      const slice = tokens.slice(i, i + span);
      const phraseNorm = slice.map(t => t.norm).join(' ');
      let entry = LEXICON_LOOKUP.get(phraseNorm);

      // Single token: also try stripping Arabic proclitic prefixes (الـ / و / بـ / لـ)
      if (!entry && span === 1) {
        const variants = getArabicVariants(slice[0].norm);
        for (const v of variants) {
          const found = LEXICON_LOOKUP.get(v);
          if (found) {
            entry = found;
            break;
          }
        }
      }

      if (entry) {
        const rawPhrase = rawText.substring(slice[0].start, slice[slice.length - 1].end);
        steps.push({
          word: rawPhrase,
          gloss: entry.gloss,
          pattern: entry.pattern,
          labelAr: entry.labelAr,
          labelFr: entry.labelFr,
          indexInSentence: slice[0].start,
          durationSec: 2.1
        });
        i += span;
        matched = true;
        break;
      }
    }

    if (matched) continue;

    // 2. Numeric sequence handling (e.g. "25", "19", "2026")
    const tok = tokens[i];
    if (/^\d+$/.test(tok.raw)) {
      for (const digit of tok.raw.slice(0, 6)) {
        const digitEntry = LEXICON_LOOKUP.get(digit);
        steps.push({
          word: `${digit} (${tok.raw})`,
          gloss: digitEntry ? digitEntry.gloss : `DIGIT_${digit}`,
          pattern: getFingerspellPattern(digit),
          labelAr: `رقم ${digit} (من العدد ${tok.raw})`,
          labelFr: `Chiffre ${digit} (${tok.raw})`,
          indexInSentence: tok.start,
          durationSec: 1.0,
          isFingerspelled: true
        });
      }
      i++;
      continue;
    }

    // 3. Skip pure connector particles when other words exist
    if (STOP_CONNECTORS.has(tok.norm) && tokens.length > 1) {
      i++;
      continue;
    }

    // 4. Open-vocabulary fallback: Fingerspell each character of unknown words / names / places
    const chars = Array.from(tok.raw.toLowerCase()).filter(c => /[\p{L}\p{N}]/u.test(c));
    if (enableFingerspelling && chars.length > 0 && fingerspelledBudget > 0) {
      const usableChars = chars.slice(0, fingerspelledBudget);
      fingerspelledBudget -= usableChars.length;

      for (const ch of usableChars) {
        const upperCh = ch.toUpperCase();
        steps.push({
          word: `${ch} ← "${tok.raw}"`,
          gloss: `SPELL_${upperCh}`,
          pattern: getFingerspellPattern(ch),
          labelAr: `تهجئة حرف "${ch}" من كلمة: ${tok.raw}`,
          labelFr: `Épellation "${upperCh}" (${tok.raw})`,
          indexInSentence: tok.start,
          durationSec: 0.9,
          isFingerspelled: true
        });
      }
    } else {
      // If budget exceeded on a huge paragraph, sign the whole word expressively
      steps.push({
        word: tok.raw,
        gloss: 'WORD_SIGN',
        pattern: 'two_hands_open',
        labelAr: tok.raw,
        labelFr: tok.raw,
        indexInSentence: tok.start,
        durationSec: 1.8
      });
    }

    i++;
  }

  // Edge case: if sentence consisted ONLY of stop connectors
  if (steps.length === 0) {
    steps.push({
      word: rawText,
      gloss: 'EXPRESSIVE_SIGN',
      pattern: 'two_hands_open',
      labelAr: rawText,
      labelFr: rawText,
      durationSec: 2.0
    });
  }

  return steps;
}
