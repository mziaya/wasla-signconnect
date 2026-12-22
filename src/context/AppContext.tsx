import React, { createContext, useContext, useState, useEffect } from 'react';
import { Language, AppTheme, TextSize, ChatMessage, AIModelConfig } from '../types';
import { TRANSLATIONS, Translations } from '../data/translations';
import { checkBackendHealth } from '../services/apiService';

interface AppContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  dir: 'rtl' | 'ltr';
  t: Translations;
  theme: AppTheme;
  setTheme: (theme: AppTheme) => void;
  textSize: TextSize;
  setTextSize: (size: TextSize) => void;
  soundEnabled: boolean;
  setSoundEnabled: (enabled: boolean) => void;
  speak: (text: string, overrideLang?: Language) => void;
  chatMessages: ChatMessage[];
  addMessage: (msg: Omit<ChatMessage, 'id' | 'timestamp'>) => void;
  clearMessages: () => void;
  aiConfig: AIModelConfig;
  updateAIConfig: (patch: Partial<AIModelConfig>) => void;
  activePage: string;
  setActivePage: (page: string) => void;
  canInstallPwa: boolean;
  installPwa: () => Promise<void>;
  isPwaInstalled: boolean;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>(() => {
    return (localStorage.getItem('wasla_lang') as Language) || 'ar';
  });

  const [theme, setThemeState] = useState<AppTheme>(() => {
    return (localStorage.getItem('wasla_theme') as AppTheme) || 'default';
  });

  const [textSize, setTextSizeState] = useState<TextSize>(() => {
    return (localStorage.getItem('wasla_text_size') as TextSize) || 'normal';
  });

  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [activePage, setActivePage] = useState<string>('landing');

  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(() => {
    const saved = localStorage.getItem('wasla_chats');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Failed to parse chats', e);
      }
    }
    return [
      {
        id: 'init-1',
        sender: 'employee',
        contentAr: 'مرحباً بك في شباك الاستقبال الإداري. كيف يمكنني خدمتك اليوم؟',
        contentFr: 'Bienvenue au guichet administratif. Comment puis-je vous aider ?',
        source: 'employee_input',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isVerifiedSign: true
      }
    ];
  });

  const [aiConfig, setAiConfig] = useState<AIModelConfig>({
    backendUrl: 'http://localhost:8000',
    isConnected: false,
    modelName: 'LSABiLSTMClassifier (BiLSTM + Attention)',
    version: '1.0.0-real-lsa',
    confidenceThreshold: 0.50,
    simulationMode: false,
    handsDetected: false,
    landmarksCount: 0
  });

  // Automatically connect to backend AI on mount
  useEffect(() => {
    checkBackendHealth().then(health => {
      if (health) {
        setAiConfig(prev => ({
          ...prev,
          isConnected: true,
          modelName: health.model_name || 'LSABiLSTMClassifier',
          version: health.version || '1.0.0-real-lsa',
          simulationMode: false
        }));
      }
    });
  }, []);

  // PWA install prompt handler
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [canInstallPwa, setCanInstallPwa] = useState<boolean>(false);
  const [isPwaInstalled, setIsPwaInstalled] = useState<boolean>(false);

  useEffect(() => {
    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setCanInstallPwa(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);

    if (window.matchMedia('(display-mode: standalone)').matches) {
      setIsPwaInstalled(true);
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
    };
  }, []);

  const installPwa = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setIsPwaInstalled(true);
      setCanInstallPwa(false);
    }
    setDeferredPrompt(null);
  };

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem('wasla_lang', lang);
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  };

  const setTheme = (newTheme: AppTheme) => {
    setThemeState(newTheme);
    localStorage.setItem('wasla_theme', newTheme);
  };

  const setTextSize = (size: TextSize) => {
    setTextSizeState(size);
    localStorage.setItem('wasla_text_size', size);
  };

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
  }, [language]);

  useEffect(() => {
    localStorage.setItem('wasla_chats', JSON.stringify(chatMessages));
  }, [chatMessages]);

  const addMessage = (msg: Omit<ChatMessage, 'id' | 'timestamp'>) => {
    const newMsg: ChatMessage = {
      ...msg,
      id: 'msg-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setChatMessages(prev => [...prev, newMsg]);

    // Speak employee message if sound is enabled
    if (soundEnabled && msg.sender === 'employee') {
      const text = language === 'ar' ? msg.contentAr : msg.contentFr;
      speak(text, language);
    }
  };

  const clearMessages = () => {
    setChatMessages([]);
    localStorage.removeItem('wasla_chats');
  };

  const updateAIConfig = (patch: Partial<AIModelConfig>) => {
    setAiConfig(prev => ({ ...prev, ...patch }));
  };

  const speak = (text: string, overrideLang?: Language) => {
    if (!('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      const targetLang = overrideLang || language;
      utterance.lang = targetLang === 'ar' ? 'ar-SA' : 'fr-FR';
      utterance.rate = 0.95;
      window.speechSynthesis.speak(utterance);
    } catch (e) {
      console.warn('Speech synthesis error', e);
    }
  };

  const dir = language === 'ar' ? 'rtl' : 'ltr';
  const t = TRANSLATIONS[language];

  return (
    <AppContext.Provider
      value={{
        language,
        setLanguage,
        dir,
        t,
        theme,
        setTheme,
        textSize,
        setTextSize,
        soundEnabled,
        setSoundEnabled,
        speak,
        chatMessages,
        addMessage,
        clearMessages,
        aiConfig,
        updateAIConfig,
        activePage,
        setActivePage,
        canInstallPwa,
        installPwa,
        isPwaInstalled
      }}
    >
      <div
        className={`min-h-screen ${
          theme === 'high-contrast' ? 'high-contrast bg-black text-yellow-300' : 'bg-slate-950 text-slate-100'
        } ${textSize === 'large' ? 'text-lg' : textSize === 'xlarge' ? 'text-xl' : 'text-base'}`}
      >
        {children}
      </div>
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
