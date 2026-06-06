import React, { useState, useEffect } from 'react';
import DiaryEditor from './DiaryEditor';
import DailyTasks from './DailyTasks';
import DiaryAnalytics from './DiaryAnalytics';
import { useStore } from '../../store/useStore';

export default function DiaryHome({ subScreen, setSubScreen }) {
  const [activeTab, setActiveTab] = useState(subScreen || 'diary');
  const { diaryEntries, getTodayStr } = useStore();
  const today = getTodayStr();
  const todayDiary = diaryEntries.find(e => e.date === today);

  useEffect(() => {
    if (subScreen) setActiveTab(subScreen);
  }, [subScreen]);

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setSubScreen(tab);
  };

  return (
    <div className="page-content">
      <div style={{ marginBottom: 20, paddingTop: 8 }}>
        <h1 style={{ fontSize: 28, fontWeight: 900, marginBottom: 4 }}>My Diary 📓</h1>
        <p style={{ fontSize: 13, color: 'var(--text-dimmed)' }}>
          {todayDiary ? "Today's entry written ✅" : "What's on your mind today? ✍️"}
        </p>
      </div>

      <div className="tab-bar" style={{ marginBottom: 20 }}>
        <button className={`tab-btn ${activeTab === 'diary' ? 'active' : ''}`}
          onClick={() => handleTabChange('diary')}>📝 Diary</button>
        <button className={`tab-btn ${activeTab === 'tasks' ? 'active' : ''}`}
          onClick={() => handleTabChange('tasks')}>✅ Tasks</button>
        <button className={`tab-btn ${activeTab === 'diary-analytics' ? 'active' : ''}`}
          onClick={() => handleTabChange('diary-analytics')}>📊 Analytics</button>
      </div>

      {activeTab === 'diary' && <DiaryEditor />}
      {activeTab === 'tasks' && <DailyTasks />}
      {activeTab === 'diary-analytics' && <DiaryAnalytics />}
    </div>
  );
}