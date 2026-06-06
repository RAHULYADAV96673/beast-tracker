import React, { useState, useEffect } from 'react';
import Challenges from './Challenges';
import Backlog from './Backlog';
import StudyAnalytics from './StudyAnalytics';
import { useStore } from '../../store/useStore';

export default function StudyHome({ subScreen, setSubScreen }) {
  const [activeTab, setActiveTab] = useState(subScreen || 'challenges');
  const { challenges, backlogs } = useStore();

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setSubScreen(tab);
  };

  useEffect(() => {
    if (subScreen) setActiveTab(subScreen);
  }, [subScreen]);

  return (
    <div className="page-content">
      {/* Header */}
      <div style={{ marginBottom: 20, paddingTop: 8 }}>
        <h1 style={{ fontSize: 28, fontWeight: 900, marginBottom: 4 }}>Study Hub 📚</h1>
        <p style={{ fontSize: 13, color: 'var(--text-dimmed)' }}>
          Challenges: {challenges.filter(c => c.status === 'active').length} active •
          Backlogs: {backlogs.filter(b => b.status === 'pending').length} pending
        </p>
      </div>

      {/* Tab Bar */}
      <div className="tab-bar" style={{ marginBottom: 20 }}>
        <button className={`tab-btn ${activeTab === 'challenges' ? 'active' : ''}`}
          onClick={() => handleTabChange('challenges')}>🎯 Challenges</button>
        <button className={`tab-btn ${activeTab === 'backlog' ? 'active' : ''}`}
          onClick={() => handleTabChange('backlog')}>📋 Backlog</button>
        <button className={`tab-btn ${activeTab === 'study-analytics' ? 'active' : ''}`}
          onClick={() => handleTabChange('study-analytics')}>📈 Analytics</button>
      </div>

      {/* Content */}
      {activeTab === 'challenges' && <Challenges />}
      {activeTab === 'backlog' && <Backlog />}
      {activeTab === 'study-analytics' && <StudyAnalytics />}
    </div>
  );
}