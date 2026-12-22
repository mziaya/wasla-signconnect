import React from 'react';
import { 
  ArrowRight, 
  ArrowLeft, 
  Sparkles, 
  Camera, 
  Bot, 
  MessageSquare, 
  LayoutGrid, 
  CheckCircle2, 
  ShieldCheck, 
  Building2, 
  Eye, 
  HeartHandshake, 
  ChevronRight,
  BookOpen
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { AvatarCanvas } from '../components/SignAvatar/AvatarCanvas';

export const LandingPage: React.FC = () => {
  const { language, t, dir, setActivePage } = useApp();
  const ArrowIcon = dir === 'rtl' ? ArrowLeft : ArrowRight;

  return (
    <div className="space-y-24 pb-20">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 lg:pt-20">
        {/* Glow backdrop effects */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] bg-blue-600/15 blur-[120px] rounded-full pointer-events-none" />
        <div className="absolute top-1/3 left-1/3 w-[300px] h-[300px] bg-cyan-500/10 blur-[100px] rounded-full pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left / Hero Text */}
            <div className="lg:col-span-7 space-y-6 text-center lg:text-start">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-950/80 border border-blue-800/80 text-blue-300 text-xs font-semibold shadow-inner">
                <Sparkles size={14} className="text-cyan-400" />
                <span>{t.hero.badge}</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight leading-[1.15]">
                {t.hero.title}
                <span className="block text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-cyan-300 to-emerald-400 mt-2">
                  {t.hero.highlight}
                </span>
              </h1>

              <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-2xl mx-auto lg:mx-0">
                {t.hero.description}
              </p>

              {/* CTAs */}
              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-4">
                <button
                  onClick={() => setActivePage('conversation')}
                  className="w-full sm:w-auto flex items-center justify-center gap-2.5 px-8 py-4 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-600 text-white rounded-2xl text-sm font-bold shadow-xl shadow-blue-600/30 transition-all transform hover:-translate-y-0.5"
                >
                  <span>{t.hero.startBtn}</span>
                  <ArrowIcon size={18} />
                </button>

                <button
                  onClick={() => setActivePage('quick-board')}
                  className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-4 bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700/80 rounded-2xl text-sm font-bold transition-colors"
                >
                  <LayoutGrid size={18} className="text-cyan-400" />
                  <span>{t.hero.exploreBtn}</span>
                </button>
              </div>

              {/* Algerian Institutions Badge */}
              <div className="pt-6 border-t border-slate-800/80 flex items-center justify-center lg:justify-start gap-3 text-xs text-slate-400">
                <Building2 size={16} className="text-blue-400 shrink-0" />
                <span>{t.hero.algerianInstitutions}</span>
              </div>
            </div>

            {/* Right / Live Interactive 3D Avatar Preview */}
            <div className="lg:col-span-5 relative">
              <div className="relative rounded-3xl p-1 bg-gradient-to-b from-blue-500/30 via-slate-800/40 to-slate-900/80 shadow-2xl">
                <div className="h-[460px] rounded-[22px] overflow-hidden">
                  <AvatarCanvas currentText="السلام عليكم / مرحباً" autoPlay={true} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Two-Way Communication Architecture Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-br from-slate-900 via-slate-900/90 to-blue-950/40 border border-slate-800 rounded-3xl p-8 sm:p-12 shadow-xl">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <span className="text-xs font-bold text-blue-400 uppercase tracking-wider block mb-2">
              {language === 'ar' ? 'نموذج التبادل الثنائي' : 'Échange Bilatéral'}
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-white">{t.hero.twoWayTitle}</h2>
            <p className="text-sm sm:text-base text-slate-300 mt-3 leading-relaxed">{t.hero.twoWayDesc}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Citizen Deaf Side */}
            <div className="p-6 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-cyan-950/80 border border-cyan-800/60 flex items-center justify-center text-cyan-400">
                  <Camera size={24} />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">
                    {language === 'ar' ? 'المواطن الأصم: لغة الإشارة ← نص' : 'Citoyen Sourd : Signe → Texte'}
                  </h3>
                  <span className="text-xs text-slate-400">
                    {language === 'ar' ? 'رؤية حاسوبية عبر الكاميرا أو لوحة الطلبات' : 'Vision par caméra ou tableau rapide'}
                  </span>
                </div>
              </div>
              <ul className="space-y-2 text-xs text-slate-300">
                <li className="flex items-center gap-2">
                  <CheckCircle2 size={14} className="text-cyan-400" />
                  <span>{language === 'ar' ? 'تتبع 21 نقطة مفصلية لكل يد لحظياً' : 'Suivi direct des 21 repères de chaque main'}</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 size={14} className="text-cyan-400" />
                  <span>{language === 'ar' ? 'اختيار فوري لوثائق الحالة المدنية والجوازات' : 'Sélection immédiate des documents officiels'}</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 size={14} className="text-cyan-400" />
                  <span>{language === 'ar' ? 'تحويل الإشارة لنص مقروء فوراً للموظف' : 'Traduction instantanée en texte clair pour l\'agent'}</span>
                </li>
              </ul>
            </div>

            {/* Employee Hearing Side */}
            <div className="p-6 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-blue-950/80 border border-blue-800/60 flex items-center justify-center text-blue-400">
                  <Bot size={24} />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">
                    {language === 'ar' ? 'الموظف الإداري: نص ← لغة إشارة' : 'Agent d\'Accueil : Texte → Signes'}
                  </h3>
                  <span className="text-xs text-slate-400">
                    {language === 'ar' ? 'أفاتار ثلاثي الأبعاد وجمل إدارية جاهزة' : 'Avatar 3D et réponses administratives prêtes'}
                  </span>
                </div>
              </div>
              <ul className="space-y-2 text-xs text-slate-300">
                <li className="flex items-center gap-2">
                  <CheckCircle2 size={14} className="text-blue-400" />
                  <span>{language === 'ar' ? 'كتابة الرد بالعربية أو الفرنسية' : 'Saisie fluide en arabe ou en français'}</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 size={14} className="text-blue-400" />
                  <span>{language === 'ar' ? 'أفاتار ثلاثي الأبعاد يترجم الرد بحركات معتمدة' : 'Animation 3D reproduisant les gestes officiels'}</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 size={14} className="text-blue-400" />
                  <span>{language === 'ar' ? 'تحكم بالسرعة وزاوية الكاميرا لإيضاح الحركة' : 'Contrôle précis de la vitesse et de l\'angle de vue'}</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-xs font-bold text-blue-400 uppercase tracking-wider block mb-2">
            {language === 'ar' ? 'المميزات الرئيسية' : 'Fonctionnalités'}
          </span>
          <h2 className="text-3xl font-black text-white">{t.features.title}</h2>
          <p className="text-sm sm:text-base text-slate-300 mt-3">{t.features.subtitle}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 hover:border-blue-500/50 transition-all hover:-translate-y-1">
            <div className="w-10 h-10 rounded-xl bg-blue-950 flex items-center justify-center text-blue-400 mb-4">
              <Camera size={20} />
            </div>
            <h3 className="text-base font-bold text-white mb-2">{t.features.f1Title}</h3>
            <p className="text-xs text-slate-400 leading-relaxed">{t.features.f1Desc}</p>
          </div>

          <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 hover:border-blue-500/50 transition-all hover:-translate-y-1">
            <div className="w-10 h-10 rounded-xl bg-cyan-950 flex items-center justify-center text-cyan-400 mb-4">
              <Bot size={20} />
            </div>
            <h3 className="text-base font-bold text-white mb-2">{t.features.f2Title}</h3>
            <p className="text-xs text-slate-400 leading-relaxed">{t.features.f2Desc}</p>
          </div>

          <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 hover:border-blue-500/50 transition-all hover:-translate-y-1">
            <div className="w-10 h-10 rounded-xl bg-emerald-950 flex items-center justify-center text-emerald-400 mb-4">
              <LayoutGrid size={20} />
            </div>
            <h3 className="text-base font-bold text-white mb-2">{t.features.f3Title}</h3>
            <p className="text-xs text-slate-400 leading-relaxed">{t.features.f3Desc}</p>
          </div>

          <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 hover:border-blue-500/50 transition-all hover:-translate-y-1">
            <div className="w-10 h-10 rounded-xl bg-indigo-950 flex items-center justify-center text-indigo-400 mb-4">
              <MessageSquare size={20} />
            </div>
            <h3 className="text-base font-bold text-white mb-2">{t.features.f4Title}</h3>
            <p className="text-xs text-slate-400 leading-relaxed">{t.features.f4Desc}</p>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-xs font-bold text-blue-400 uppercase tracking-wider block mb-2">
            {language === 'ar' ? 'مراحل الخدمة' : 'Processus Simple'}
          </span>
          <h2 className="text-3xl font-black text-white">{t.howItWorks.title}</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 relative">
            <span className="text-2xl font-black text-blue-500/40 block mb-2">01</span>
            <h4 className="text-sm font-bold text-white mb-1">{t.howItWorks.step1}</h4>
            <p className="text-xs text-slate-400 leading-relaxed">{t.howItWorks.step1Desc}</p>
          </div>

          <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 relative">
            <span className="text-2xl font-black text-blue-500/40 block mb-2">02</span>
            <h4 className="text-sm font-bold text-white mb-1">{t.howItWorks.step2}</h4>
            <p className="text-xs text-slate-400 leading-relaxed">{t.howItWorks.step2Desc}</p>
          </div>

          <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 relative">
            <span className="text-2xl font-black text-blue-500/40 block mb-2">03</span>
            <h4 className="text-sm font-bold text-white mb-1">{t.howItWorks.step3}</h4>
            <p className="text-xs text-slate-400 leading-relaxed">{t.howItWorks.step3Desc}</p>
          </div>

          <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 relative">
            <span className="text-2xl font-black text-blue-500/40 block mb-2">04</span>
            <h4 className="text-sm font-bold text-white mb-1">{t.howItWorks.step4}</h4>
            <p className="text-xs text-slate-400 leading-relaxed">{t.howItWorks.step4Desc}</p>
          </div>
        </div>
      </section>

      {/* Ethical Transparency Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="p-8 rounded-3xl bg-amber-950/20 border border-amber-800/40 flex flex-col md:flex-row items-center gap-6">
          <div className="w-14 h-14 rounded-2xl bg-amber-950/80 border border-amber-700/60 flex items-center justify-center text-amber-400 shrink-0">
            <ShieldCheck size={32} />
          </div>
          <div className="flex-1 text-center md:text-start">
            <div className="inline-block px-2.5 py-0.5 rounded-full bg-amber-900/50 text-amber-300 text-[11px] font-bold mb-2">
              {t.lsaNotice.pill}
            </div>
            <h3 className="text-lg font-bold text-white mb-1">{t.lsaNotice.title}</h3>
            <p className="text-xs text-amber-200/80 leading-relaxed">{t.lsaNotice.desc}</p>
          </div>
          <button
            onClick={() => setActivePage('settings')}
            className="px-5 py-2.5 bg-amber-600 hover:bg-amber-500 text-slate-950 rounded-xl text-xs font-bold shrink-0 transition-colors"
          >
            {language === 'ar' ? 'استعراض قاموس LSA' : 'Dictionnaire LSA'}
          </button>
        </div>
      </section>

      {/* Bottom CTA Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-gradient-to-r from-blue-700 to-cyan-600 p-8 sm:p-12 text-center text-white shadow-2xl relative overflow-hidden">
          <h2 className="text-3xl sm:text-4xl font-black tracking-tight mb-4">
            {language === 'ar' ? 'جاهز لخدمة المواطنين دون عوائق؟' : 'Prêt à accueillir tous les citoyens sans barrière ?'}
          </h2>
          <p className="text-sm sm:text-base text-blue-100 max-w-xl mx-auto mb-8">
            {language === 'ar'
              ? 'انتقل مباشرة إلى شباك المحادثة التفاعلي أو تصفح بطاقات التواصل السريع.'
              : 'Accédez directement au guichet d\'échange direct ou explorez le tableau visuel.'}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <button
              onClick={() => setActivePage('dashboard')}
              className="px-8 py-3.5 bg-slate-950 hover:bg-slate-900 text-white rounded-2xl text-xs font-extrabold shadow-lg transition-transform hover:scale-105"
            >
              {language === 'ar' ? 'فتح لوحة التحكم' : 'Accéder au Tableau de Bord'}
            </button>
            <button
              onClick={() => setActivePage('quick-board')}
              className="px-8 py-3.5 bg-white/20 hover:bg-white/30 backdrop-blur-md text-white rounded-2xl text-xs font-extrabold transition-colors"
            >
              {language === 'ar' ? 'لوحة الوثائق السريعة' : 'Tableau des démarches'}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};