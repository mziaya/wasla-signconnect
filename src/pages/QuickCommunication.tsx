import React, { useState } from 'react';
import { 
  CreditCard, 
  FileText, 
  Home, 
  BookOpen, 
  HeartPulse, 
  Coins, 
  HelpCircle, 
  Info, 
  CalendarCheck, 
  UploadCloud, 
  Search, 
  Smile, 
  Clock, 
  PenTool, 
  CheckCircle2, 
  AlertTriangle, 
  Send, 
  Volume2, 
  Bot, 
  Sparkles, 
  ArrowLeft, 
  ArrowRight,
  Filter,
  Phone,
  Utensils,
  Navigation
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { QUICK_PHRASES } from '../data/quickPhrases';
import { QuickPhrase } from '../types';
import { AvatarCanvas } from '../components/SignAvatar/AvatarCanvas';

export const QuickCommunication: React.FC = () => {
  const { language, t, dir, addMessage, setActivePage, speak } = useApp();
  const ArrowIcon = dir === 'rtl' ? ArrowLeft : ArrowRight;

  const [activeCategory, setActiveCategory] = useState<'all' | 'daily_life' | 'emergency' | 'documents' | 'requests' | 'employee_responses'>('all');
  const [selectedPhrase, setSelectedPhrase] = useState<QuickPhrase | null>(QUICK_PHRASES[0]);
  const [showAvatarModal, setShowAvatarModal] = useState<boolean>(false);

  const getIcon = (name: string) => {
    switch (name) {
      case 'CreditCard': return <CreditCard size={22} className="text-blue-400" />;
      case 'FileText': return <FileText size={22} className="text-cyan-400" />;
      case 'Home': return <Home size={22} className="text-emerald-400" />;
      case 'BookOpen': return <BookOpen size={22} className="text-purple-400" />;
      case 'HeartPulse': return <HeartPulse size={22} className="text-rose-400" />;
      case 'Coins': return <Coins size={22} className="text-amber-400" />;
      case 'HelpCircle': return <HelpCircle size={22} className="text-yellow-400" />;
      case 'Info': return <Info size={22} className="text-sky-400" />;
      case 'CalendarCheck': return <CalendarCheck size={22} className="text-indigo-400" />;
      case 'UploadCloud': return <UploadCloud size={22} className="text-teal-400" />;
      case 'Search': return <Search size={22} className="text-blue-400" />;
      case 'Smile': return <Smile size={22} className="text-emerald-400" />;
      case 'Clock': return <Clock size={22} className="text-amber-400" />;
      case 'PenTool': return <PenTool size={22} className="text-cyan-400" />;
      case 'CheckCircle2': return <CheckCircle2 size={22} className="text-emerald-400" />;
      case 'Phone': return <Phone size={22} className="text-cyan-400" />;
      case 'Utensils': return <Utensils size={22} className="text-amber-400" />;
      case 'Navigation': return <Navigation size={22} className="text-indigo-400" />;
      default: return <AlertTriangle size={22} className="text-amber-400" />;
    }
  };

  const filteredPhrases = activeCategory === 'all'
    ? QUICK_PHRASES
    : QUICK_PHRASES.filter(p => p.category === activeCategory);

  const handleSendToConversation = (phrase: QuickPhrase) => {
    const isEmp = phrase.category === 'employee_responses';
    addMessage({
      sender: isEmp ? 'employee' : 'deaf_citizen',
      contentAr: phrase.textAr,
      contentFr: phrase.textFr,
      signGloss: phrase.signId,
      source: 'quick_board',
      isVerifiedSign: true
    });
    setActivePage('conversation');
  };

  const handlePlayAudio = (phrase: QuickPhrase) => {
    const text = language === 'ar' ? phrase.textAr : phrase.textFr;
    speak(text, language);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
            <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider">
              {language === 'ar' ? 'لوحة التواصل البصري للمواطن' : 'Tableau Visuel d\'Accessibilité'}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white">{t.quickBoard.title}</h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-2xl">{t.quickBoard.desc}</p>
        </div>

        {/* Category Filter Pills */}
        <div className="flex flex-wrap items-center gap-2 bg-slate-900 p-1.5 rounded-2xl border border-slate-800 text-xs">
          <button
            onClick={() => setActiveCategory('all')}
            className={`px-3 py-1.5 rounded-xl font-bold transition-colors ${
              activeCategory === 'all' ? 'bg-blue-600 text-white shadow' : 'text-slate-400 hover:text-white'
            }`}
          >
            {t.quickBoard.allCategories}
          </button>
          <button
            onClick={() => setActiveCategory('daily_life')}
            className={`px-3 py-1.5 rounded-xl font-bold transition-colors ${
              activeCategory === 'daily_life' ? 'bg-cyan-600 text-white shadow' : 'text-slate-400 hover:text-white'
            }`}
          >
            {language === 'ar' ? 'الحياة اليومية والسفر' : 'Vie quotidienne'}
          </button>
          <button
            onClick={() => setActiveCategory('emergency')}
            className={`px-3 py-1.5 rounded-xl font-bold transition-colors ${
              activeCategory === 'emergency' ? 'bg-rose-600 text-white shadow' : 'text-slate-400 hover:text-white'
            }`}
          >
            {language === 'ar' ? 'الصحة والطوارئ' : 'Santé & Urgence'}
          </button>
          <button
            onClick={() => setActiveCategory('documents')}
            className={`px-3 py-1.5 rounded-xl font-bold transition-colors ${
              activeCategory === 'documents' ? 'bg-blue-600 text-white shadow' : 'text-slate-400 hover:text-white'
            }`}
          >
            {t.quickBoard.documents}
          </button>
          <button
            onClick={() => setActiveCategory('requests')}
            className={`px-3 py-1.5 rounded-xl font-bold transition-colors ${
              activeCategory === 'requests' ? 'bg-blue-600 text-white shadow' : 'text-slate-400 hover:text-white'
            }`}
          >
            {t.quickBoard.requests}
          </button>
          <button
            onClick={() => setActiveCategory('employee_responses')}
            className={`px-3 py-1.5 rounded-xl font-bold transition-colors ${
              activeCategory === 'employee_responses' ? 'bg-blue-600 text-white shadow' : 'text-slate-400 hover:text-white'
            }`}
          >
            {t.quickBoard.employeeQuick}
          </button>
        </div>
      </div>

      {/* Selected Item Preview Sticky Card */}
      {selectedPhrase && (
        <div className="p-5 rounded-3xl bg-gradient-to-r from-blue-950/80 via-slate-900 to-slate-950 border border-blue-500/40 shadow-2xl flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-blue-950 border border-blue-500/40 flex items-center justify-center shrink-0 shadow-inner">
              {getIcon(selectedPhrase.iconName)}
            </div>
            <div>
              <span className="text-[10px] font-bold text-blue-400 uppercase tracking-wider block">
                {language === 'ar' ? 'الطلب أو الوثيقة المحددة' : 'Demande sélectionnée'}
              </span>
              <h2 className="text-base sm:text-lg font-black text-white mt-0.5">
                {language === 'ar' ? selectedPhrase.textAr : selectedPhrase.textFr}
              </h2>
              <p className="text-xs text-slate-400 italic">
                {language === 'ar' ? selectedPhrase.textFr : selectedPhrase.textAr}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              onClick={() => handlePlayAudio(selectedPhrase)}
              className="flex items-center gap-1.5 px-3.5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl text-xs font-semibold transition-colors"
              title={t.quickBoard.speakPhrase}
            >
              <Volume2 size={15} className="text-blue-400" />
              <span>{t.quickBoard.speakPhrase}</span>
            </button>

            <button
              onClick={() => setShowAvatarModal(true)}
              className="flex items-center gap-1.5 px-3.5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl text-xs font-semibold transition-colors"
            >
              <Bot size={15} className="text-cyan-400" />
              <span>{t.quickBoard.previewSign}</span>
            </button>

            <button
              onClick={() => handleSendToConversation(selectedPhrase)}
              className="flex items-center gap-1.5 px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-blue-600/30 transition-transform hover:scale-105"
            >
              <Send size={14} />
              <span>{t.quickBoard.addToConversation}</span>
            </button>
          </div>
        </div>
      )}

      {/* Visual Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredPhrases.map(phrase => {
          const isSelected = selectedPhrase?.id === phrase.id;
          return (
            <div
              key={phrase.id}
              onClick={() => setSelectedPhrase(phrase)}
              className={`p-6 rounded-3xl border transition-all cursor-pointer flex flex-col justify-between group ${
                isSelected
                  ? 'bg-slate-900 border-blue-500 shadow-xl shadow-blue-500/10 -translate-y-1'
                  : 'bg-slate-900/60 border-slate-800 hover:border-slate-700 hover:bg-slate-900'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-center group-hover:scale-110 transition-transform">
                    {getIcon(phrase.iconName)}
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-950 text-slate-400 uppercase tracking-wider border border-slate-800">
                    {phrase.adminSector}
                  </span>
                </div>

                <h3 className="text-sm font-bold text-white group-hover:text-blue-400 transition-colors leading-snug mb-1">
                  {language === 'ar' ? phrase.textAr : phrase.textFr}
                </h3>
                <p className="text-xs text-slate-400 italic leading-relaxed">
                  {language === 'ar' ? phrase.textFr : phrase.textAr}
                </p>
              </div>

              <div className="pt-4 mt-4 border-t border-slate-800/80 flex items-center justify-between">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handlePlayAudio(phrase);
                  }}
                  className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
                >
                  <Volume2 size={16} />
                </button>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleSendToConversation(phrase);
                  }}
                  className="flex items-center gap-1 text-xs font-bold text-blue-400 hover:text-blue-300"
                >
                  <span>{language === 'ar' ? 'إرسال مباشر' : 'Envoyer'}</span>
                  <ArrowIcon size={14} />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* 3D Sign Modal Preview */}
      {showAvatarModal && selectedPhrase && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl space-y-4 p-6">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-blue-400 uppercase tracking-wider block">
                  {language === 'ar' ? 'معاينة لغة الإشارة' : 'Aperçu 3D du Signe'}
                </span>
                <h3 className="text-base font-bold text-white">
                  {language === 'ar' ? selectedPhrase.textAr : selectedPhrase.textFr}
                </h3>
              </div>
              <button
                onClick={() => setShowAvatarModal(false)}
                className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-bold transition-colors"
              >
                {language === 'ar' ? 'إغلاق' : 'Fermer'}
              </button>
            </div>

            <div className="h-[380px] rounded-2xl overflow-hidden">
              <AvatarCanvas currentText={selectedPhrase.textAr} autoPlay={true} />
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => {
                  setShowAvatarModal(false);
                  handleSendToConversation(selectedPhrase);
                }}
                className="flex items-center gap-1.5 px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold shadow transition-colors"
              >
                <Send size={14} />
                <span>{t.quickBoard.addToConversation}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};