import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/Navigation/Navbar';
import { Footer } from './components/Navigation/Footer';
import { LandingPage } from './pages/LandingPage';
import { Dashboard } from './pages/Dashboard';
import { SignToText } from './pages/SignToText';
import { TextToSign } from './pages/TextToSign';
import { Conversation } from './pages/Conversation';
import { QuickCommunication } from './pages/QuickCommunication';
import { Settings } from './pages/Settings';

const MainRouter: React.FC = () => {
  const { activePage } = useApp();

  const renderPage = () => {
    switch (activePage) {
      case 'landing':
        return <LandingPage />;
      case 'dashboard':
        return <Dashboard />;
      case 'sign-to-text':
        return <SignToText />;
      case 'text-to-sign':
        return <TextToSign />;
      case 'conversation':
        return <Conversation />;
      case 'quick-board':
        return <QuickCommunication />;
      case 'settings':
        return <Settings />;
      default:
        return <LandingPage />;
    }
  };

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-1">
        {renderPage()}
      </main>
      <Footer />
    </div>
  );
};

export function App() {
  return (
    <AppProvider>
      <MainRouter />
    </AppProvider>
  );
}

export default App;