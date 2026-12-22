import React, { useState } from 'react';
import { 
  Sliders, 
  Languages, 
  Eye, 
  Type, 
  Server, 
  BookOpen, 
  ShieldCheck, 
  Trash2, 
  CheckCircle2, 
  AlertCircle, 
  RefreshCw, 
  Search,
  Sparkles
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { LSA_SIGNS } from '../data/lsaDictionary';
import { TextSize, AppTheme } from '../types';

export const Settings: React.FC = () => {
  const { 
    language, 
    setLanguage, 
    t, 
    theme, 
    setTheme, 
    textSize, 
    setTextSize, 
    aiConfig, 
    updateAIConfig, 
    clearMessages 
  } = useApp();

  const [backendUrlInput, setBackendUrlInput] = useState<string>(aiConfig.backendUrl);
  const [testingConnection, setTestingConnection] = useState<boolean>(false);
  const [connectionMessage, setConnectionMessage] = useState<{ success: boolean; text: string } | null>(null);

  const [searchDict, setSearchDict] = useState<string>("");

  const testBackendConnection = async () => {
    setTestingConnection(true);
    setConnectionMessage(null);
    try {
      const res = await fetch(`${backendUrlInput}/health`, { method: 'GET' });
      if (res.ok) {
        const data = await res.json();
        updateAIConfig({
          backendUrl: backendUrlInput,
          isConnected: true,
          modelName: data.model_name || 'LSA-DZ-Transformer',
          version: data.version || '1.0.0'
        });
        setConnectionMessage({
          success: true,
          text: language === 'ar' ? 'تم الاتصال بخادم الذكاء الاصطناعي بنجاح!' : 'Connexion au serveur IA réussie !'
        });
      } else {
        throw new Error('Server returned error status');
      }
    } catch (err) {
      updateAIConfig({ isConnected: false });
      setConnectionMessage({
        success: false,
        text: language === 'ar'
          ? 'تعذر الوصول إلى الخادم المحلي. يمكنك تشغيل خادم FastAPI في مجلد backend/ أو الاعتماد على وضع المحاكاة.'
          : 'Serveur injoignable. Démarrez le backend FastAPI ou utilisez le mode simulation.'
      });
    } finally {
      setTestingConnection(false);
    }
  };

  const filteredSigns = LSA_SIGNS.filter(s =>
    s.labelAr.toLowerCase().includes(searchDict.toLowerCase()) ||
    s.labelFr.toLowerCase().includes(searchDict.toLowerCase()) ||
    s.gloss.toLowerCase().includes(searchDict.toLowerCase())
  );

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 mb-1">
          <span className="w-2.5 h-2.5 rounded-full bg-slate-400" />
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
            {language === 'ar' ? 'لوحة التفضيلات' : 'Configuration'}
          </span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-black text-white">{t.settings.title}</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
        {/* Left Column: Accessibility & Display */}
        <div className="space-y-6">
          {/* Language Preference */}
          <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
            <div className="flex items-center gap-2">
              <Languages size={18} className="text-blue-400" />
              <h3 className="text-sm font-bold text-white">{t.settings.language}</h3>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => setLanguage('ar')}
                className={`p-3.5 rounded-2xl border text-xs font-bold transition-all text-center ${
                  language === 'ar'
                    ? 'bg-blue-600 text-white border-blue-500 shadow-md shadow-blue-600/20'
                    : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                }`}
              >
                العربية (RTL)
              </button>
              <button
                onClick={() => setLanguage('fr')}
                className={`p-3.5 rounded-2xl border text-xs font-bold transition-all text-center ${
                  language === 'fr'
                    ? 'bg-blue-600 text-white border-blue-500 shadow-md shadow-blue-600/20'
                    : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                }`}
              >
                Français (LTR)
              </button>
            </div>
          </div>

          {/* Theme & High Contrast */}
          <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
            <div className="flex items-center gap-2">
              <Eye size={18} className="text-cyan-400" />
              <h3 className="text-sm font-bold text-white">{t.settings.contrast}</h3>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => setTheme('dark')}
                className={`p-3.5 rounded-2xl border text-xs font-bold transition-all text-center ${
                  theme === 'dark'
                    ? 'bg-blue-600 text-white border-blue-500 shadow-md shadow-blue-600/20'
                    : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                }`}
              >
                {t.settings.normalTheme}
              </button>
              <button
                onClick={() => setTheme('high-contrast')}
                className={`p-3.5 rounded-2xl border text-xs font-bold transition-all text-center ${
                  theme === 'high-contrast'
                    ? 'bg-yellow-400 text-black border-yellow-300 shadow-md font-black'
                    : 'bg-slate-950 border-slate-800 text-yellow-400 hover:border-yellow-500/50'
                }`}
              >
                {t.settings.highContrastTheme}
              </button>
            </div>
          </div>

          {/* Text Size Multiplier */}
          <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
            <div className="flex items-center gap-2">
              <Type size={18} className="text-emerald-400" />
              <h3 className="text-sm font-bold text-white">{t.settings.fontSize}</h3>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {(['normal', 'large', 'xlarge'] as TextSize[]).map(size => (
                <button
                  key={size}
                  onClick={() => setTextSize(size)}
                  className={`p-3 rounded-2xl border text-xs font-bold transition-all text-center ${
                    textSize === size
                      ? 'bg-blue-600 text-white border-blue-500 shadow-md'
                      : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  {size === 'normal'
                    ? t.settings.normal
                    : size === 'large'
                    ? t.settings.large
                    : t.settings.xlarge}
                </button>
              ))}
            </div>
          </div>

          {/* Privacy and Data Clearance */}
          <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
            <div className="flex items-center gap-2">
              <ShieldCheck size={18} className="text-emerald-400" />
              <h3 className="text-sm font-bold text-white">{t.settings.privacyTitle}</h3>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">{t.settings.privacyDesc}</p>
            <button
              onClick={() => {
                if (window.confirm(language === 'ar' ? 'هل تريد مسح جميع البيانات المخزنة محلياً؟' : 'Purger les données ?')) {
                  clearMessages();
                  localStorage.clear();
                  window.location.reload();
                }
              }}
              className="flex items-center gap-2 px-4 py-2.5 bg-red-950/60 hover:bg-red-900/80 text-red-300 border border-red-800/80 rounded-xl text-xs font-semibold transition-colors"
            >
              <Trash2 size={14} />
              <span>{t.settings.clearStorage}</span>
            </button>
          </div>
        </div>

        {/* Right Column: AI Backend & LSA Dictionary Browser */}
        <div className="space-y-6">
          {/* AI Backend Connection */}
          <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Server size={18} className="text-blue-400" />
                <h3 className="text-sm font-bold text-white">{t.settings.backendConfig}</h3>
              </div>
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  aiConfig.isConnected
                    ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                    : 'bg-slate-800 text-slate-400'
                }`}
              >
                {aiConfig.isConnected ? 'Connecté' : 'Mode Standby'}
              </span>
            </div>

            <div className="space-y-3">
              <label className="text-xs text-slate-400 block">{t.settings.apiUrl}</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={backendUrlInput}
                  onChange={(e) => setBackendUrlInput(e.target.value)}
                  dir="ltr"
                  className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:border-blue-500 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={testBackendConnection}
                  disabled={testingConnection}
                  className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white rounded-xl text-xs font-bold transition-colors shrink-0"
                >
                  <RefreshCw size={13} className={testingConnection ? 'animate-spin' : ''} />
                  <span>{t.settings.testConnection}</span>
                </button>
              </div>

              {connectionMessage && (
                <div
                  className={`p-3 rounded-xl border text-xs flex items-center gap-2 ${
                    connectionMessage.success
                      ? 'bg-emerald-950/60 border-emerald-800 text-emerald-200'
                      : 'bg-amber-950/60 border-amber-800 text-amber-200'
                  }`}
                >
                  {connectionMessage.success ? <CheckCircle2 size={15} /> : <AlertCircle size={15} />}
                  <span>{connectionMessage.text}</span>
                </div>
              )}
            </div>

            {/* Simulation Mode Toggle */}
            <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-white block">
                  {language === 'ar' ? 'وضع المحاكاة الإدارية (Demo)' : 'Mode Simulation LSA'}
                </span>
                <span className="text-[11px] text-slate-400">
                  {language === 'ar' ? 'تفعيل الإشارات النموذجية للتجربة' : 'Permet de tester les flux LSA'}
                </span>
              </div>
              <input
                type="checkbox"
                checked={aiConfig.simulationMode}
                onChange={(e) => updateAIConfig({ simulationMode: e.target.checked })}
                className="w-5 h-5 accent-blue-600 rounded cursor-pointer"
              />
            </div>
          </div>

          {/* LSA Dictionary Explorer */}
          <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <BookOpen size={18} className="text-cyan-400" />
                <h3 className="text-sm font-bold text-white">{t.settings.dictionaryBrowser}</h3>
              </div>
              <span className="text-xs text-slate-400">{filteredSigns.length} signes</span>
            </div>

            <div className="relative">
              <Search size={14} className="absolute top-3 start-3 text-slate-500" />
              <input
                type="text"
                value={searchDict}
                onChange={(e) => setSearchDict(e.target.value)}
                placeholder={language === 'ar' ? 'بحث في إشارات لغة الإشارة الجزائرية...' : 'Rechercher un signe LSA...'}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl ps-9 pe-4 py-2 text-xs text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div className="space-y-2 max-h-[360px] overflow-y-auto pr-1">
              {filteredSigns.map(sign => (
                <div
                  key={sign.id}
                  className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 space-y-1 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-white">{sign.labelAr}</span>
                    <span className="text-[10px] font-semibold text-emerald-400 bg-emerald-950/60 border border-emerald-800/80 px-2 py-0.5 rounded-full">
                      LSA DZ
                    </span>
                  </div>
                  <span className="text-[11px] text-slate-400 block italic">{sign.labelFr}</span>
                  <p className="text-[11px] text-slate-400 leading-snug pt-1">
                    {language === 'ar' ? sign.descriptionAr : sign.descriptionFr}
                  </p>
                  {sign.nonManualFeatures && (
                    <span className="text-[10px] text-cyan-400 block pt-0.5">
                      {language === 'ar' ? `تعبير وجهي: ${sign.nonManualFeatures}` : `Non-manuel: ${sign.nonManualFeatures}`}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};