import React, { useState } from 'react';
import { Camera, ArrowRight, ArrowLeft, Info, Sparkles, MessageSquare, Volume2, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CameraView } from '../components/CameraPreview/CameraView';
import { LSA_SIGNS } from '../data/lsaDictionary';

export const SignToText: React.FC = () => {
  const { language, t, dir, setActivePage, speak } = useApp();
  const ArrowIcon = dir === 'rtl' ? ArrowLeft : ArrowRight;
  const [selectedGloss, setSelectedGloss] = useState<string>("");

  const verifiedDictionary = LSA_SIGNS.filter(s => s.category !== 'greetings');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="w-2.5 h-2.5 rounded-full bg-cyan-400" />
            <span className="text-xs font-bold text-cyan-400 uppercase tracking-wider">
              {language === 'ar' ? 'واجهة المواطن الأصم' : 'Interface Citoyen Sourd'}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white">{t.signToText.title}</h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-2xl">{t.signToText.desc}</p>
        </div>

        <button
          onClick={() => setActivePage('conversation')}
          className="flex items-center gap-2 px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 rounded-xl text-xs font-bold transition-colors shrink-0"
        >
          <MessageSquare size={15} className="text-blue-400" />
          <span>{language === 'ar' ? 'الانتقال للشباك المزدوج' : 'Mode Guichet Direct'}</span>
          <ArrowIcon size={14} />
        </button>
      </div>

      {/* Main Grid: Camera View + Guide & Reference */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Camera & Vision Engine */}
        <div className="lg:col-span-8">
          <CameraView standalone={true} />
        </div>

        {/* Right: Algerian LSA Reference Gestures */}
        <div className="lg:col-span-4 space-y-6">
          <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
            <div className="flex items-center gap-2">
              <Sparkles size={18} className="text-cyan-400" />
              <h3 className="text-base font-bold text-white">
                {language === 'ar' ? 'إشارات LSA المعتمدة' : 'Signes LSA Référencés'}
              </h3>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              {language === 'ar'
                ? 'قائمة الإشارات الإدارية الأكثر تداولاً في المرافق العمومية الجزائرية. انقر للاستماع لشرح الحركة:'
                : 'Gestes administratifs algériens vérifiés. Cliquez pour écouter les repères d\'exécution :'}
            </p>

            {/* Guide Tabs */}
            <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs">
              <span className="text-[11px] font-bold text-cyan-400 px-2">
                {language === 'ar' ? 'دليل الحركات الحية:' : 'Guide des Gestes Réels :'}
              </span>
            </div>

            <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
              <div className="p-3 rounded-xl bg-slate-950/80 border border-cyan-800/60 text-xs space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-cyan-300">
                    {language === 'ar' ? 'الحروف الأبجدية (تهجئة الأصابع)' : 'Alphabet & Épellation'}
                  </span>
                  <span className="text-[10px] bg-cyan-950 text-cyan-400 px-2 py-0.5 rounded-full border border-cyan-800">
                    {language === 'ar' ? 'حرفاً بحرف' : 'Lettre'}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-1.5 pt-1 text-[11px]">
                  <span className="p-1 rounded bg-slate-900 border border-slate-800 text-center">أ : قبضة يد</span>
                  <span className="p-1 rounded bg-slate-900 border border-slate-800 text-center">ب : كف مفتوح</span>
                  <span className="p-1 rounded bg-slate-900 border border-slate-800 text-center">ت : سبابة وخنصر</span>
                  <span className="p-1 rounded bg-slate-900 border border-slate-800 text-center">د : سبابة ممدودة</span>
                  <span className="p-1 rounded bg-slate-900 border border-slate-800 text-center">ن : V سبابة+وسطى</span>
                  <span className="p-1 rounded bg-slate-900 border border-slate-800 text-center">ش : 3 أصابع</span>
                  <span className="p-1 rounded bg-slate-900 border border-slate-800 text-center">م : إبهام+سبابة OK</span>
                  <span className="p-1 rounded bg-slate-900 border border-slate-800 text-center">س : إبهام+خنصر</span>
                  <span className="p-1 rounded bg-slate-900 border border-slate-800 text-center">ي : خنصر بمفرده</span>
                </div>
              </div>

              {verifiedDictionary.map(sign => (
                <div
                  key={sign.id}
                  onClick={() => {
                    setSelectedGloss(sign.gloss);
                    const desc = language === 'ar' ? sign.descriptionAr : sign.descriptionFr;
                    speak(desc, language);
                  }}
                  className={`p-3 rounded-xl border text-xs cursor-pointer transition-all ${
                    selectedGloss === sign.gloss
                      ? 'bg-blue-950/80 border-blue-500 text-white'
                      : 'bg-slate-950/60 border-slate-800/80 text-slate-300 hover:bg-slate-950 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-white">
                      {language === 'ar' ? sign.labelAr : sign.labelFr}
                    </span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        speak(language === 'ar' ? sign.labelAr : sign.labelFr, language);
                      }}
                      className="p-1 text-slate-400 hover:text-cyan-400 transition-colors"
                      title="Écouter"
                    >
                      <Volume2 size={13} />
                    </button>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-snug">
                    {language === 'ar' ? sign.descriptionAr : sign.descriptionFr}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Privacy Note */}
          <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 flex items-start gap-3 text-xs text-slate-400">
            <ShieldCheck size={18} className="text-emerald-400 shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              {language === 'ar'
                ? 'لا يتم نقل صور الكاميرا عبر الشبكة. معالجة النقاط المفصلية تتم محلياً على المتصفح لحماية حرمة المواطنين.'
                : 'Aucune image vidéo n\'est transmise sur le réseau. Le calcul géométrique est 100% local.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};