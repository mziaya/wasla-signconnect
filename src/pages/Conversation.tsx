import React, { useState } from 'react';
import { 
  Camera, 
  Bot, 
  Send, 
  Trash2, 
  Download, 
  Volume2, 
  Sparkles, 
  User, 
  Building2, 
  Clock, 
  FileText, 
  CheckCircle2, 
  LayoutGrid,
  Maximize2,
  Mic,
  MicOff
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CameraView } from '../components/CameraPreview/CameraView';
import { AvatarCanvas } from '../components/SignAvatar/AvatarCanvas';
import { QUICK_PHRASES } from '../data/quickPhrases';

export const Conversation: React.FC = () => {
  const { language, t, chatMessages, addMessage, clearMessages, speak, setActivePage } = useApp();

  const [employeeInput, setEmployeeInput] = useState<string>("");
  const [activeAvatarText, setActiveAvatarText] = useState<string>('مرحباً بك في شباك الاستقبال الإداري');
  const [viewMode, setViewMode] = useState<'split' | 'deaf_focus' | 'employee_focus'>('split');
  const [isListening, setIsListening] = useState<boolean>(false);

  const toggleListening = () => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      alert(language === 'ar' ? 'خاصية التحدث الصوتي غير مدعومة في هذا المتصفح' : 'Reconnaissance vocale non supportée');
      return;
    }
    try {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      const recognition = new SpeechRecognition();
      recognition.lang = language === 'ar' ? 'ar-DZ' : 'fr-FR';
      recognition.continuous = false;
      recognition.interimResults = false;

      recognition.onstart = () => setIsListening(true);
      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setEmployeeInput(transcript);
        setActiveAvatarText(transcript);
        setIsListening(false);
      };
      recognition.onerror = () => setIsListening(false);
      recognition.onend = () => setIsListening(false);

      recognition.start();
    } catch (e) {
      console.warn('Speech recognition error', e);
      setIsListening(false);
    }
  };

  const employeeQuick = QUICK_PHRASES.filter(p => p.category === 'employee_responses');
  const citizenQuick = [
    ...QUICK_PHRASES.filter(p => p.category === 'daily_life').slice(0, 2),
    ...QUICK_PHRASES.filter(p => p.category === 'emergency').slice(0, 1),
    ...QUICK_PHRASES.filter(p => p.category === 'documents').slice(0, 1)
  ];

  const handleSendEmployeeMessage = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!employeeInput.trim()) return;

    addMessage({
      sender: 'employee',
      contentAr: employeeInput.trim(),
      contentFr: employeeInput.trim(),
      source: 'employee_input',
      isVerifiedSign: true
    });

    setActiveAvatarText(employeeInput.trim());
    setEmployeeInput("");
  };

  const handleExportTranscript = () => {
    if (chatMessages.length === 0) return;
    const header = `WASLA — SignConnect DZ | Relevé Officiel d'Échange d'Accueil\nDate: ${new Date().toLocaleDateString()}\n------------------------------------------------------------\n`;
    const rows = chatMessages.map(m => {
      const sender = m.sender === 'deaf_citizen' ? '[CITOYEN SOURD - LSA]' : '[AGENT D\'ACCUEIL]';
      return `${m.timestamp} ${sender} : ${language === 'ar' ? m.contentAr : m.contentFr}`;
    }).join('\n\n');

    const blob = new Blob([header + rows], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `wasla-session-${Date.now()}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Top Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-2xl bg-slate-900 border border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
            <h1 className="text-xl font-black text-white">{t.liveConversation.title}</h1>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">{t.liveConversation.desc}</p>
        </div>

        <div className="flex items-center gap-2">
          {/* View Mode Toggle for Counter Screens */}
          <div className="hidden sm:flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs">
            <button
              onClick={() => setViewMode('split')}
              className={`px-2.5 py-1 rounded-lg font-bold transition-colors ${
                viewMode === 'split' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              {language === 'ar' ? 'عرض مزدوج' : 'Double écran'}
            </button>
            <button
              onClick={() => setViewMode('deaf_focus')}
              className={`px-2.5 py-1 rounded-lg font-bold transition-colors ${
                viewMode === 'deaf_focus' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              {language === 'ar' ? 'تركيز الكاميرا' : 'Caméra usager'}
            </button>
            <button
              onClick={() => setViewMode('employee_focus')}
              className={`px-2.5 py-1 rounded-lg font-bold transition-colors ${
                viewMode === 'employee_focus' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              {language === 'ar' ? 'تركيز الأفاتار' : 'Avatar 3D'}
            </button>
          </div>

          <button
            onClick={() => setActivePage('quick-board')}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl text-xs font-semibold transition-colors"
          >
            <LayoutGrid size={14} className="text-cyan-400" />
            <span>{t.nav.quickBoard}</span>
          </button>

          <button
            onClick={handleExportTranscript}
            disabled={chatMessages.length === 0}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-slate-200 border border-slate-700 rounded-xl text-xs font-semibold transition-colors"
            title={t.liveConversation.exportTranscript}
          >
            <Download size={14} />
            <span className="hidden md:inline">{t.liveConversation.exportTranscript}</span>
          </button>

          <button
            onClick={clearMessages}
            disabled={chatMessages.length === 0}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-red-950/60 hover:bg-red-900/80 disabled:opacity-50 text-red-300 border border-red-800/80 rounded-xl text-xs font-semibold transition-colors"
            title={t.liveConversation.clearHistory}
          >
            <Trash2 size={14} />
            <span className="hidden md:inline">{t.liveConversation.clearHistory}</span>
          </button>
        </div>
      </div>

      {/* Main Dual Counter Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left Side: Deaf Citizen Terminal (Camera + Sign recognition) */}
        {(viewMode === 'split' || viewMode === 'deaf_focus') && (
          <div className={`${viewMode === 'split' ? 'lg:col-span-6' : 'lg:col-span-12'} flex flex-col space-y-4`}>
            <div className="flex items-center justify-between px-2">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-cyan-400" />
                <span className="text-xs font-bold text-white uppercase tracking-wider">
                  {t.liveConversation.deafCitizenSide}
                </span>
              </div>
              <span className="text-[11px] text-slate-400">
                {language === 'ar' ? 'لغة الإشارة ← نص للموظف' : 'Signes LSA → Texte'}
              </span>
            </div>

            {/* Camera Component */}
            <div className="min-h-[560px]">
              <CameraView />
            </div>

            {/* Quick Document shortcuts for Citizen */}
            <div className="p-3 bg-slate-900 rounded-2xl border border-slate-800">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-2 px-1">
                {language === 'ar' ? 'اختصارات وثائق سريعة للمواطن:' : 'Raccourcis documents rapides :'}
              </span>
              <div className="grid grid-cols-2 gap-2">
                {citizenQuick.map(q => (
                  <button
                    key={q.id}
                    onClick={() => {
                      addMessage({
                        sender: 'deaf_citizen',
                        contentAr: q.textAr,
                        contentFr: q.textFr,
                        source: 'quick_board',
                        isVerifiedSign: true
                      });
                    }}
                    className="text-start p-2 rounded-xl bg-slate-950 hover:bg-slate-800/80 border border-slate-800 text-[11px] font-medium text-slate-200 transition-colors truncate"
                  >
                    {language === 'ar' ? q.textAr : q.textFr}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Right Side: Employee Terminal (Avatar Display for Deaf Citizen + Text typing by Clerk) */}
        {(viewMode === 'split' || viewMode === 'employee_focus') && (
          <div className={`${viewMode === 'split' ? 'lg:col-span-6' : 'lg:col-span-12'} flex flex-col space-y-4`}>
            <div className="flex items-center justify-between px-2">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-cyan-400 animate-pulse" />
                <span className="text-xs font-bold text-white uppercase tracking-wider">
                  {language === 'ar' ? 'شاشة عرض لغة الإشارة للمواطن الأصم (المستقبل)' : 'Écran Avatar LSA pour le Citoyen Sourd'}
                </span>
              </div>
              <span className="text-[11px] text-cyan-300 font-semibold bg-cyan-950/80 px-2 py-0.5 rounded-full border border-cyan-800">
                {language === 'ar' ? 'الآلي يترجم جمل الموظف إلى إشارات' : 'Traduction automatique en LSA'}
              </span>
            </div>

            {/* 3D Avatar Component */}
            <div className="h-[520px]">
              <AvatarCanvas currentText={activeAvatarText} autoPlay={true} />
            </div>

            {/* Employee Typing & Quick Actions */}
            <div className="p-4 bg-slate-900 rounded-2xl border border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-slate-300">
                  {language === 'ar' ? 'صندوق كتابة عون الاستقبال (العميل في الشباك):' : 'Saisie de l\'Agent d\'Accueil :'}
                </span>
                <span className="text-[10px] text-slate-400">
                  {language === 'ar' ? 'اكتب أي جملة ليترجمها الآلي فوراً للأصم' : 'Tapez pour animer l\'avatar'}
                </span>
              </div>

              <form onSubmit={handleSendEmployeeMessage} className="flex gap-2">
                <div className="relative flex-1 flex items-center">
                  <input
                    type="text"
                    value={employeeInput}
                    onChange={(e) => {
                      setEmployeeInput(e.target.value);
                      if (e.target.value.trim().length > 1) {
                        setActiveAvatarText(e.target.value);
                      }
                    }}
                    placeholder={language === 'ar' ? 'اكتب أي جملة أو اسم أو سؤال ليترجمها الآلي فوراً إلى إشارات...' : t.liveConversation.typeEmployeeResponse}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 pe-10 text-xs text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={toggleListening}
                    className={`absolute end-2 p-1.5 rounded-lg transition-colors ${
                      isListening
                        ? 'bg-red-600 text-white animate-pulse'
                        : 'text-slate-400 hover:text-blue-400'
                    }`}
                    title={language === 'ar' ? 'تحدث بالصوت ليترجم للأصم' : 'Parler au micro'}
                  >
                    {isListening ? <MicOff size={14} /> : <Mic size={14} />}
                  </button>
                </div>
                <button
                  type="submit"
                  disabled={!employeeInput.trim()}
                  className="flex items-center gap-1.5 px-4 py-2.5 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 disabled:opacity-50 text-white rounded-xl text-xs font-bold shadow transition-colors shrink-0"
                >
                  <Send size={13} />
                  <span>{language === 'ar' ? 'عرض وترجمة للأصم' : t.liveConversation.sendBtn}</span>
                </button>
              </form>

              {/* Quick Universal & Counter Response Chips */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
                {[
                  { id: 'c1', textAr: 'السلام عليكم، كيف حالك؟', textFr: 'Bonjour, comment allez-vous ?' },
                  { id: 'c2', textAr: 'أين توجد محطة الحافلات أو المستشفى؟', textFr: 'Où se trouve la gare ou l’hôpital ?' },
                  { id: 'c3', textAr: 'أريد شراء ماء وطعام، كم السعر؟', textFr: 'Eau et nourriture, combien ?' },
                  { id: 'c4', textAr: 'من فضلك، أحتاج بطاقة التعريف الوطنية', textFr: "S'il vous plaît, la carte d'identité" },
                  { id: 'c5', textAr: 'توجه إلى الشباك رقم 3 لدفع الرسوم', textFr: 'Allez au guichet N° 3 pour les frais' },
                  { id: 'c6', textAr: 'نعم، الوثيقة جاهزة، يرجى التوقيع هنا', textFr: 'Document prêt, veuillez signer ici' }
                ].map(p => (
                  <button
                    key={p.id}
                    onClick={() => {
                      const text = language === 'ar' ? p.textAr : p.textFr;
                      setEmployeeInput(text);
                      setActiveAvatarText(text);
                      addMessage({
                        sender: 'employee',
                        contentAr: p.textAr,
                        contentFr: p.textFr,
                        source: 'employee_input',
                        isVerifiedSign: true
                      });
                    }}
                    className="shrink-0 px-2.5 py-1 bg-slate-950 hover:bg-slate-800 border border-slate-800 rounded-lg text-[11px] text-slate-300 hover:text-cyan-300 transition-colors"
                  >
                    {language === 'ar' ? p.textAr : p.textFr}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Shared Unified Conversation Ledger */}
      <div className="rounded-3xl bg-slate-900 border border-slate-800 p-6 space-y-4 shadow-xl">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <Clock size={16} className="text-blue-400" />
            <h3 className="text-sm font-bold text-white">
              {language === 'ar' ? 'سجل المحادثة المتزامن' : 'Fil d\'échange synchronisé'}
            </h3>
            <span className="text-[11px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-300">
              {chatMessages.length} {language === 'ar' ? 'مدخلات' : 'échanges'}
            </span>
          </div>

          <span className="text-[11px] text-slate-500">
            {language === 'ar' ? 'محفوظ محلياً في هذه الجلسة' : 'Historique sécurisé en session locale'}
          </span>
        </div>

        {chatMessages.length === 0 ? (
          <div className="text-center py-12 text-slate-500 text-xs">
            {t.liveConversation.emptyLedger}
          </div>
        ) : (
          <div className="space-y-3 max-h-[360px] overflow-y-auto pr-2">
            {chatMessages.map(msg => {
              const isDeaf = msg.sender === 'deaf_citizen';
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isDeaf ? 'items-start' : 'items-end'}`}
                >
                  <div
                    className={`max-w-[85%] sm:max-w-[70%] p-4 rounded-2xl border shadow-md space-y-1 ${
                      isDeaf
                        ? 'bg-gradient-to-r from-slate-950 to-slate-900 border-cyan-500/40 text-slate-100 rounded-tr-none'
                        : 'bg-gradient-to-r from-blue-900/40 to-blue-950/70 border-blue-500/40 text-white rounded-tl-none'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3 text-[10px] text-slate-400 pb-1 border-b border-slate-800/60">
                      <div className="flex items-center gap-1.5">
                        {isDeaf ? <Camera size={11} className="text-cyan-400" /> : <Bot size={11} className="text-blue-400" />}
                        <span className="font-bold uppercase tracking-wider">
                          {isDeaf
                            ? language === 'ar' ? 'المواطن الأصم (LSA)' : 'Citoyen Sourd (LSA)'
                            : language === 'ar' ? 'عون الاستقبال' : 'Agent d\'Accueil'}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => {
                            const text = language === 'ar' ? msg.contentAr : msg.contentFr;
                            speak(text, language);
                          }}
                          className="hover:text-cyan-400 transition-colors"
                          title="Écouter"
                        >
                          <Volume2 size={12} />
                        </button>
                        <span>{msg.timestamp}</span>
                      </div>
                    </div>

                    <p className="text-sm font-semibold pt-1">
                      {language === 'ar' ? msg.contentAr : msg.contentFr}
                    </p>
                    <p className="text-xs text-slate-400 italic">
                      {language === 'ar' ? msg.contentFr : msg.contentAr}
                    </p>

                    {/* Button to play back on 3D avatar */}
                    <div className="pt-2 flex items-center justify-end">
                      <button
                        onClick={() => {
                          const text = language === 'ar' ? msg.contentAr : msg.contentFr;
                          setActiveAvatarText(text);
                        }}
                        className="flex items-center gap-1 text-[10px] font-bold text-blue-400 hover:text-blue-300"
                      >
                        <Bot size={11} />
                        <span>{language === 'ar' ? 'عرض على الأفاتار' : 'Animer en 3D'}</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};