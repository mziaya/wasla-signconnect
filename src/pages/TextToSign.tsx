import React, { useState } from 'react';
import { Bot, Send, Trash2, Sparkles, MessageSquare, CheckCircle2, AlertCircle, ArrowLeft, ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { AvatarCanvas } from '../components/SignAvatar/AvatarCanvas';
import { QUICK_PHRASES } from '../data/quickPhrases';

export const TextToSign: React.FC = () => {
  const { language, t, dir, setActivePage, addMessage } = useApp();
  const ArrowIcon = dir === 'rtl' ? ArrowLeft : ArrowRight;

  const [inputText, setInputText] = useState<string>('السلام عليكم، كيف حالك؟ أنا في طريقي إلى المنزل');
  const [activeSignText, setActiveSignText] = useState<string>('السلام عليكم، كيف حالك؟ أنا في طريقي إلى المنزل');
  const [inputLang, setInputLang] = useState<'ar' | 'fr'>('ar');

  const quickExamples = QUICK_PHRASES.filter(
    p => p.category === 'daily_life' || p.category === 'emergency' || p.category === 'employee_responses'
  );

  const handleTranslate = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputText.trim()) return;
    setActiveSignText(inputText.trim());
  };

  const handleSendToLiveConversation = () => {
    if (!activeSignText.trim()) return;
    addMessage({
      sender: 'employee',
      contentAr: inputLang === 'ar' ? activeSignText : activeSignText,
      contentFr: inputLang === 'fr' ? activeSignText : activeSignText,
      source: 'employee_input',
      isVerifiedSign: true
    });
    setActivePage('conversation');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
            <span className="text-xs font-bold text-blue-400 uppercase tracking-wider">
              {language === 'ar' ? 'واجهة موظف الاستقبال' : 'Interface Agent d\'Accueil'}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white">{t.textToSign.title}</h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-2xl">{t.textToSign.desc}</p>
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

      {/* Main Grid: Avatar Canvas + Text Input Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: 3D Sign Language Avatar */}
        <div className="lg:col-span-7">
          <div className="h-[520px]">
            <AvatarCanvas currentText={activeSignText} autoPlay={true} />
          </div>
        </div>

        {/* Right: Text Input & Administrative Presets */}
        <div className="lg:col-span-5 space-y-6">
          {/* Input Box */}
          <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-white uppercase tracking-wider">
                {language === 'ar' ? 'رسالة الرد أو التوجيه' : 'Texte à traduire en LSA'}
              </span>

              {/* Language Selection */}
              <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs">
                <button
                  type="button"
                  onClick={() => setInputLang('ar')}
                  className={`px-2.5 py-1 rounded-lg font-bold transition-colors ${
                    inputLang === 'ar' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  العربية
                </button>
                <button
                  type="button"
                  onClick={() => setInputLang('fr')}
                  className={`px-2.5 py-1 rounded-lg font-bold transition-colors ${
                    inputLang === 'fr' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Français
                </button>
              </div>
            </div>

            <form onSubmit={handleTranslate} className="space-y-3">
              <div className="relative">
                <textarea
                  value={inputText}
                  onChange={(e) => {
                    setInputText(e.target.value);
                    if (e.target.value.trim().length > 1) {
                      setActiveSignText(e.target.value);
                    }
                  }}
                  dir={inputLang === 'ar' ? 'rtl' : 'ltr'}
                  rows={4}
                  placeholder={
                    language === 'ar'
                      ? 'اكتب أي جملة تريد ترجمتها (حوار يومي، صحة، سفر، أسماء، أو إدارة)...'
                      : 'Tapez n’importe quelle phrase (vie quotidienne, santé, voyage, noms ou administration)...'
                  }
                  className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-4 text-sm text-white placeholder-slate-500 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors resize-none"
                />
                {inputText && (
                  <button
                    type="button"
                    onClick={() => setInputText('')}
                    className="absolute top-3 end-3 p-1 text-slate-500 hover:text-slate-300 transition-colors"
                  >
                    <Trash2 size={16} />
                  </button>
                )}
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="submit"
                  className="flex-1 flex items-center justify-center gap-2 py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-blue-600/20 transition-all"
                >
                  <Sparkles size={15} />
                  <span>{t.textToSign.generateSigns}</span>
                </button>

                <button
                  type="button"
                  onClick={handleSendToLiveConversation}
                  className="flex items-center gap-2 px-4 py-3 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl text-xs font-bold transition-colors"
                  title="Transférer au guichet direct"
                >
                  <Send size={15} />
                  <span className="hidden sm:inline">{language === 'ar' ? 'إرسال للشباك' : 'Au guichet'}</span>
                </button>
              </div>
            </form>
          </div>

          {/* Quick Universal & Administrative Presets */}
          <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-3">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
              {language === 'ar' ? 'أمثلة شاملة للتجربة الفورية (حياة يومية، صحة، سفر، وإدارة):' : 'Exemples complets (Vie quotidienne, Santé, Transport, Administration) :'}
            </span>

            <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
              {quickExamples.map(phrase => (
                <button
                  key={phrase.id}
                  onClick={() => {
                    const text = inputLang === 'ar' ? phrase.textAr : phrase.textFr;
                    setInputText(text);
                    setActiveSignText(text);
                  }}
                  className="w-full text-start p-3 rounded-xl bg-slate-950/70 hover:bg-slate-950 border border-slate-800 hover:border-blue-500/50 text-xs font-medium text-slate-200 transition-all flex items-center justify-between group"
                >
                  <span className="line-clamp-2">{inputLang === 'ar' ? phrase.textAr : phrase.textFr}</span>
                  <Sparkles size={13} className="text-blue-400 opacity-0 group-hover:opacity-100 transition-opacity shrink-0 mr-2" />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};