import React, { useState } from 'react';
import './App.css';
import { AppProvider, useStore } from './store/useStore';
import BottomNav from './components/BottomNav';
import Dashboard from './components/Dashboard';
import StudyHome from './components/Study/StudyHome';
import DiaryHome from './components/Diary/DiaryHome';
import AnalyticsDashboard from './components/Analytics/AnalyticsDashboard';
import ProfileHome from './components/Profile/ProfileHome';
import Onboarding from './components/Onboarding/Onboarding';
import LevelUpModal from './components/common/LevelUpModal';

function AppContent() {
  const { onboarded, xpFloats, toasts, levelUpData, setLevelUpData } = useStore();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [subScreen, setSubScreen] = useState(null);

  if (!onboarded) {
    return <Onboarding />;
  }

  const renderScreen = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard setActiveTab={setActiveTab} setSubScreen={setSubScreen} />;
      case 'study':
        return <StudyHome subScreen={subScreen} setSubScreen={setSubScreen} />;
      case 'diary':
        return <DiaryHome subScreen={subScreen} setSubScreen={setSubScreen} />;
      case 'analytics':
        return <AnalyticsDashboard />;
      case 'profile':
        return <ProfileHome />;
      default:
        return <Dashboard setActiveTab={setActiveTab} setSubScreen={setSubScreen} />;
    }
  };

  return (
    <>
      {renderScreen()}
      <BottomNav activeTab={activeTab} setActiveTab={(tab) => {
        setActiveTab(tab);
        setSubScreen(null);
      }} />

      {xpFloats.map(f => (
        <div key={f.id} className="xp-float" style={{ left: f.x - 30, top: f.y - 20 }}>
          +{f.amount} XP ⚡
        </div>
      ))}

      <div className="toast-container">
        {toasts.map(t => (
          <div key={t.id} className={`toast toast-${t.type}`}>
            {t.message}
          </div>
        ))}
      </div>

      {levelUpData && <LevelUpModal data={levelUpData} onClose={() => setLevelUpData(null)} />}
    </>
  );
}

function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}

export default App;