import React from 'react';
import { 
  Camera, 
  Bot, 
  MessageSquare, 
  LayoutGrid, 
  Sliders, 
  History, 
  CheckCircle2, 
  AlertCircle, 
  Sparkles, 
  Volume2, 
  Download, 
  Building2, 
  Clock, 
  Send, 
  ArrowLeft, 
  ArrowRight 
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export const Dashboard: React.FC = () => {
  const { 
    language, 
    t, 
    dir, 
    setActivePage, 
    aiConfig, 
    chatMessages, 
    clearMessages, 
    isPwaInstalled, 
    soundEnabled 
  } = useApp();

  const ArrowIcon = dir === 'rtl' ? ArrowLeft : ArrowRight;

  const cards = [
    {
      id: 'conversation',
      title: t.nav.liveConversation,
      desc: language === 'ar' ? 'نمط الشباك المزدوج للحوار المباشر بين المواطن والموظف' : 'Guichet interactif bilatéral en temps réel',
      icon: MessageSquare,
      color: 'from-blue-600 to-indigo-600',
      badge: language === 'ar' ? 'الأكثر استخداماً' : 'Recommandé'
    },
    {
      id: 'quick-board',
      title: t.nav.quickBoard,
      desc: language === 'ar' ? 'بطاقات بصرية ذكية لبطاقة التعريف، شهادة S12، الإقامة والصكوك' : 'Sélection visuelle des démarches administratives',
      icon: LayoutGrid,
      color: 'from-cyan-600 to-blue-600',
      badge: language === 'ar' ? 'فوري' : 'Instantané'
    },
    {
      id: 'sign-to-text',
      title: t.nav.signToText,
      desc: language === 'ar' ? 'تتبع معالم اليدين بالكاميرا والتعرف على إشارات المواطن الأصم' : 'Vision par caméra et suivi des repères de la main',
      icon: Camera,
      color: 'from-emerald-600 to-teal-600',
      badge: 'Vision CV'
    },
    {
      id: 'text-to-sign',
      title: t.nav.textToSign,
      desc: language === 'ar' ? 'كتابة الرد وعرضه عبر أفاتار ثلاثي الأبعاد بلغة الإشارة' : 'Traduction de texte vers l\'avatar 3D articulé',
      icon: Bot,
      color: 'from-purple-600 to-pink-600',
      badge: 'Three.js 3D'
    },
    {
      id: 'settings',
      title: t.nav.settings,
      desc: language === 'ar' ? 'تخصيص اللغات، التباين العالي، حجم الخط وربط خادم الذكاء الاصطناعي' : 'Accessibilité, langues, contraste et serveur IA',
      icon: Sliders,
      color: 'from-slate-700 to-slate-800',
      badge: 'Config'
    }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Welcome Banner */}
      <div className="relative rounded-3xl bg-gradient-to-r from-blue-950 via-slate-900 to-slate-950 border border-blue-900/50 p-6 sm:p-8 overflow-hidden shadow-2xl">
        <div className="absolute top-0 right-0 w-80 h-80 bg-blue-500/10 blur-[90px] rounded-full pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-xs font-bold text-blue-400 tracking-wide uppercase">
                {language === 'ar' ? 'شباك الاستقبال الإداري الرقمي' : 'Guichet d\'Accueil Numérique'}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white">{t.dashboard.welcome}</h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">{t.dashboard.desc}</p>
          </div>

          <button
            onClick={() => setActivePage('conversation')}
            className="flex items-center gap-2 px-6 py-3.5 bg-blue-600 hover:bg-blue-500 text-white rounded-2xl text-xs font-bold shadow-lg shadow-blue-600/30 transition-transform hover:scale-105 shrink-0"
          >
            <span>{t.dashboard.startSession}</span>
            <ArrowIcon size={16} />
          </button>
        </div>
      </div>

      {/* System Status Indicators Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* LSA Model Status */}
        <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-slate-400 text-[11px] block">{t.dashboard.modelStatus}</span>
            <span className="text-xs font-bold text-white">
              {aiConfig.isConnected
                ? language === 'ar'
                  ? 'نموذج LSA متصل بنجاح'
                  : 'Modèle LSA Connecté'
                : aiConfig.simulationMode
                ? language === 'ar'
                  ? 'محاكاة LSA نشطة'
                  : 'Simulation LSA active'
                : language === 'ar'
                ? 'قيد التهيئة (Standby)'
                : 'En attente serveur'}
            </span>
          </div>
          <div
            className={`w-9 h-9 rounded-xl flex items-center justify-center ${
              aiConfig.simulationMode || aiConfig.isConnected
                ? 'bg-emerald-950 text-emerald-400 border border-emerald-800/80'
                : 'bg-amber-950 text-amber-400 border border-amber-800/80'
            }`}
          >
            <Sparkles size={18} />
          </div>
        </div>

        {/* PWA / Offline Status */}
        <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-slate-400 text-[11px] block">{t.dashboard.pwaStatus}</span>
            <span className="text-xs font-bold text-white">
              {isPwaInstalled
                ? language === 'ar'
                  ? 'مثبت (Ready)'
                  : 'Installé (Prêt)'
                : language === 'ar'
                ? 'جاهز للتثبيت'
                : 'Prêt à installer'}
            </span>
          </div>
          <div className="w-9 h-9 rounded-xl bg-cyan-950 text-cyan-400 border border-cyan-800/80 flex items-center justify-center">
            <Download size={18} />
          </div>
        </div>

        {/* Audio Assistance */}
        <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-slate-400 text-[11px] block">{t.accessibility.audioAssistance}</span>
            <span className="text-xs font-bold text-white">
              {soundEnabled ? (language === 'ar' ? 'مفعل (Speech Synthesis)' : 'Actif (TTS)') : (language === 'ar' ? 'معطل' : 'Désactivé')}
            </span>
          </div>
          <div className="w-9 h-9 rounded-xl bg-blue-950 text-blue-400 border border-blue-800/80 flex items-center justify-center">
            <Volume2 size={18} />
          </div>
        </div>

        {/* Local Security */}
        <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-slate-400 text-[11px] block">{language === 'ar' ? 'الخصوصية والأمان' : 'Confidentialité'}</span>
            <span className="text-xs font-bold text-emerald-400">
              {language === 'ar' ? 'معالجة محلية 100%' : '100% Local sécurisé'}
            </span>
          </div>
          <div className="w-9 h-9 rounded-xl bg-emerald-950 text-emerald-400 border border-emerald-800/80 flex items-center justify-center">
            <CheckCircle2 size={18} />
          </div>
        </div>
      </div>

      {/* Main Modules Grid */}
      <div className="space-y-4">
        <h2 className="text-lg font-bold text-white flex items-center gap-2">
          <Building2 size={18} className="text-blue-400" />
          <span>{language === 'ar' ? 'أقسام المنصة والخدمات' : 'Modules de l\'Application'}</span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {cards.map(card => {
            const Icon = card.icon;
            return (
              <div
                key={card.id}
                onClick={() => setActivePage(card.id)}
                className="group p-6 rounded-3xl bg-slate-900 border border-slate-800 hover:border-blue-500/60 shadow-lg transition-all hover:-translate-y-1 cursor-pointer flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className={`w-12 h-12 rounded-2xl bg-gradient-to-tr ${card.color} flex items-center justify-center text-white shadow-md`}>
                      <Icon size={22} />
                    </div>
                    <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
                      {card.badge}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-white group-hover:text-blue-400 transition-colors mb-2">
                    {card.title}
                  </h3>
                  <p className="text-xs text-slate-400 leading-relaxed mb-6">{card.desc}</p>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-slate-800/80 text-xs font-bold text-blue-400 group-hover:text-blue-300">
                  <span>{language === 'ar' ? 'فتح الواجهة' : 'Accéder'}</span>
                  <ArrowIcon size={14} className="group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Recent Conversation Activity */}
      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <History size={18} className="text-blue-400" />
            <h3 className="text-base font-bold text-white">{t.dashboard.recentActions}</h3>
            <span className="text-xs px-2 py-0.5 rounded-full bg-slate-800 text-slate-400">
              {chatMessages.length} {language === 'ar' ? 'رسائل' : 'messages'}
            </span>
          </div>

          {chatMessages.length > 0 && (
            <button
              onClick={() => setActivePage('conversation')}
              className="text-xs text-blue-400 hover:underline font-bold"
            >
              {language === 'ar' ? 'عرض السجل الكامل' : 'Voir tout'}
            </button>
          )}
        </div>

        {chatMessages.length === 0 ? (
          <div className="text-center py-8 text-xs text-slate-500">
            {language === 'ar' ? 'لا توجد محادثات سابقة. ابدأ جلسة جديدة الآن.' : 'Aucune conversation récente.'}
          </div>
        ) : (
          <div className="space-y-2">
            {chatMessages.slice(-3).reverse().map(msg => (
              <div
                key={msg.id}
                className="p-3.5 rounded-2xl bg-slate-950/70 border border-slate-800 flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`w-2 h-2 rounded-full shrink-0 ${
                      msg.sender === 'deaf_citizen' ? 'bg-cyan-400' : 'bg-blue-500'
                    }`}
                  />
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                      {msg.sender === 'deaf_citizen'
                        ? language === 'ar'
                          ? 'المواطن الأصم'
                          : 'Citoyen Sourd'
                        : language === 'ar'
                        ? 'عون الاستقبال'
                        : 'Agent d\'Accueil'}
                    </span>
                    <p className="text-xs font-semibold text-white mt-0.5">
                      {language === 'ar' ? msg.contentAr : msg.contentFr}
                    </p>
                  </div>
                </div>
                <span className="text-[10px] text-slate-500 shrink-0 flex items-center gap-1">
                  <Clock size={11} />
                  {msg.timestamp}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};