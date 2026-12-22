import React from 'react';
import { 
  Languages, 
  SunMedium, 
  Download, 
  MessageSquare, 
  Camera, 
  Bot, 
  LayoutGrid, 
  Sliders, 
  LayoutDashboard, 
  Volume2, 
  VolumeX, 
  Eye, 
  CheckCircle2, 
  ShieldCheck 
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const Navbar: React.FC = () => {
  const { 
    language, 
    setLanguage, 
    t, 
    theme, 
    setTheme, 
    activePage, 
    setActivePage, 
    canInstallPwa, 
    installPwa, 
    isPwaInstalled, 
    soundEnabled, 
    setSoundEnabled 
  } = useApp();

  const navItems = [
    { id: 'dashboard', label: t.nav.dashboard, icon: LayoutDashboard },
    { id: 'sign-to-text', label: t.nav.signToText, icon: Camera },
    { id: 'text-to-sign', label: t.nav.textToSign, icon: Bot },
    { id: 'conversation', label: t.nav.liveConversation, icon: MessageSquare },
    { id: 'quick-board', label: t.nav.quickBoard, icon: LayoutGrid },
    { id: 'settings', label: t.nav.settings, icon: Sliders }
  ];

  return (
    <header className="sticky top-0 z-50 bg-slate-950/90 border-b border-slate-800 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Brand */}
          <div 
            onClick={() => setActivePage('landing')} 
            className="flex items-center gap-3 cursor-pointer group select-none"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-700 via-blue-600 to-cyan-400 p-0.5 shadow-lg shadow-blue-500/20 group-hover:scale-105 transition-transform">
              <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
                <span className="text-xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-300">
                  و
                </span>
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-base font-extrabold tracking-tight text-white group-hover:text-blue-400 transition-colors">
                  {language === 'ar' ? 'وَصْـلَة' : 'WASLA'}
                </span>
                <span className="text-[10px] uppercase font-bold px-1.5 py-0.5 bg-blue-950 text-blue-400 border border-blue-800 rounded">
                  DZ
                </span>
              </div>
              <span className="text-[11px] text-slate-400 block -mt-0.5">SignConnect DZ</span>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="hidden xl:flex items-center gap-1">
            {navItems.map(item => {
              const Icon = item.icon;
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActivePage(item.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                    isActive
                      ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30 font-bold'
                      : 'text-slate-300 hover:text-white hover:bg-slate-900'
                  }`}
                >
                  <Icon size={15} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Actions & Accessibility Utilities */}
          <div className="flex items-center gap-2">
            {/* Audio Toggle */}
            <button
              onClick={() => setSoundEnabled(!soundEnabled)}
              className={`p-2 rounded-xl border text-xs transition-colors ${
                soundEnabled
                  ? 'bg-slate-900 border-slate-700 text-blue-400'
                  : 'bg-slate-900 border-slate-800 text-slate-500'
              }`}
              title={soundEnabled ? 'صوت المساعد نشط' : 'كتم الصوت'}
              aria-label="Toggle voice output"
            >
              {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
            </button>

            {/* High Contrast Accessibility Toggle */}
            <button
              onClick={() => setTheme(theme === 'high-contrast' ? 'dark' : 'high-contrast')}
              className={`p-2 rounded-xl border text-xs transition-colors ${
                theme === 'high-contrast'
                  ? 'bg-yellow-400 text-black border-yellow-300 font-bold'
                  : 'bg-slate-900 border-slate-800 text-slate-300 hover:text-white'
              }`}
              title={t.settings.highContrastTheme}
              aria-label="High contrast mode"
            >
              <Eye size={16} />
            </button>

            {/* Language Switcher */}
            <button
              onClick={() => setLanguage(language === 'ar' ? 'fr' : 'ar')}
              className="flex items-center gap-1.5 px-2.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-800 rounded-xl text-xs font-bold transition-colors"
              title="Changer la langue / تغيير اللغة"
            >
              <Languages size={14} className="text-blue-400" />
              <span>{language === 'ar' ? 'Français' : 'العربية'}</span>
            </button>

            {/* PWA Install Button */}
            {canInstallPwa && !isPwaInstalled && (
              <button
                onClick={installPwa}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-emerald-600/20 transition-all animate-bounce"
              >
                <Download size={14} />
                <span className="hidden sm:inline">{t.nav.installApp}</span>
              </button>
            )}

            {isPwaInstalled && (
              <span className="hidden md:flex items-center gap-1 text-[11px] font-semibold text-emerald-400 bg-emerald-950/60 border border-emerald-800 px-2 py-1 rounded-lg">
                <CheckCircle2 size={13} />
                {t.nav.installed}
              </span>
            )}
          </div>
        </div>

        {/* Mobile / Compact Navigation Bar */}
        <div className="flex xl:hidden items-center justify-between overflow-x-auto py-2 border-t border-slate-800/80 gap-1 text-xs">
          {navItems.map(item => {
            const Icon = item.icon;
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActivePage(item.id)}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-lg shrink-0 font-medium ${
                  isActive ? 'bg-blue-600 text-white font-bold' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Icon size={13} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
};