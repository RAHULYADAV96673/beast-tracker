import React, { useState } from 'react';
import { useStore } from '../../store/useStore';
import Achievements from './Achievements';

export default function ProfileHome() {
  const store = useStore();
  const {
    username, avatar, totalXP, currentLevel, startDate,
    challenges, backlogs, diaryEntries, xpLog,
    streaks, earnedBadges, getTitle, getXPProgress, setState
  } = store;

  const [activeSection, setActiveSection] = useState('overview');
  const [editMode, setEditMode] = useState(false);
  const [editName, setEditName] = useState(username);

  const title = getTitle();
  const xpProgress = getXPProgress();
  const daysActive = Math.max(1,
    Math.ceil((new Date() - new Date(startDate)) / (1000 * 60 * 60 * 24)) + 1
  );

  const handleSaveName = () => {
    if (editName.trim()) {
      setState(prev => ({ ...prev, username: editName.trim() }));
      setEditMode(false);
    }
  };

  if (activeSection === 'badges') {
    return (
      <div className="page-content">
        <button className="btn-secondary" onClick={() => setActiveSection('overview')}
          style={{ marginBottom: 16, marginTop: 8 }}>← Back</button>
        <Achievements />
      </div>
    );
  }

  if (activeSection === 'stats') {
    return (
      <div className="page-content">
        <button className="btn-secondary" onClick={() => setActiveSection('overview')}
          style={{ marginBottom: 16, marginTop: 8 }}>← Back</button>
        <h2 style={{ fontSize: 24, fontWeight: 800, marginBottom: 20 }}>📊 Personal Stats</h2>

        <div className="glass-card" style={{ padding: 20, marginBottom: 16 }}>
          <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 14 }}>⚡ XP Stats</h3>
          {[
            { label: 'Total XP (Lifetime)', value: totalXP.toLocaleString() },
            { label: 'Average Daily XP', value: Math.round(totalXP / daysActive) },
            { label: 'XP This Week', value: xpLog.filter(l => { const d = new Date(l.timestamp); const now = new Date(); return (now - d) < 7 * 24 * 60 * 60 * 1000; }).reduce((s, l) => s + l.amount, 0) },
          ].map((s, i) => (
            <div key={i} style={{
              display: 'flex', justifyContent: 'space-between', padding: '10px 0',
              borderBottom: i < 2 ? '1px solid var(--border-color)' : 'none',
            }}>
              <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{s.label}</span>
              <span className="stat-number" style={{ fontSize: 14, color: 'var(--accent-gold)' }}>{s.value}</span>
            </div>
          ))}
        </div>

        <div className="glass-card" style={{ padding: 20, marginBottom: 16 }}>
          <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 14 }}>🔥 Streak Stats</h3>
          {[
            { label: 'Best Overall Streak', value: `${streaks.overall.best} days` },
            { label: 'Best Challenge Streak', value: `${streaks.challenge.best} days` },
            { label: 'Best Diary Streak', value: `${streaks.diary.best} days` },
            { label: 'Best Task Streak', value: `${streaks.tasks.best} days` },
          ].map((s, i) => (
            <div key={i} style={{
              display: 'flex', justifyContent: 'space-between', padding: '10px 0',
              borderBottom: i < 3 ? '1px solid var(--border-color)' : 'none',
            }}>
              <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{s.label}</span>
              <span className="stat-number" style={{ fontSize: 14 }}>{s.value}</span>
            </div>
          ))}
        </div>

        <div className="glass-card" style={{ padding: 20 }}>
          <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 14 }}>📊 Activity</h3>
          {[
            { label: 'Days Active', value: daysActive },
            { label: 'Challenges Created', value: challenges.length },
            { label: 'Challenges Completed', value: challenges.filter(c => c.status === 'completed').length },
            { label: 'Backlogs Added', value: backlogs.length },
            { label: 'Backlogs Cleared', value: backlogs.filter(b => b.status === 'completed').length },
            { label: 'Diary Entries', value: diaryEntries.length },
            { label: 'Total Words Written', value: diaryEntries.reduce((s, e) => s + (e.wordCount || 0), 0).toLocaleString() },
            { label: 'Tasks Completed', value: xpLog.filter(l => l.source === 'task').length },
            { label: 'Badges Earned', value: earnedBadges.length },
          ].map((s, i) => (
            <div key={i} style={{
              display: 'flex', justifyContent: 'space-between', padding: '8px 0',
              borderBottom: i < 8 ? '1px solid var(--border-color)' : 'none',
            }}>
              <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{s.label}</span>
              <span className="stat-number" style={{ fontSize: 13 }}>{s.value}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="page-content">
      <div className="gradient-card" style={{
        padding: 32, marginBottom: 20, textAlign: 'center', marginTop: 8,
        background: 'linear-gradient(135deg, rgba(108,99,255,0.2), rgba(255,101,132,0.1))',
      }}>
        <div style={{
          width: 80, height: 80, borderRadius: '50%', fontSize: 40,
          background: 'linear-gradient(135deg, #6C63FF, #FF6584)', margin: '0 auto 12px',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          border: '3px solid rgba(108,99,255,0.5)',
          boxShadow: '0 0 20px rgba(108,99,255,0.3)',
        }}>
          {avatar}
        </div>

        {editMode ? (
          <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginBottom: 8 }}>
            <input className="input-field" value={editName}
              onChange={e => setEditName(e.target.value)}
              style={{ maxWidth: 200, textAlign: 'center' }} />
            <button className="btn-secondary" onClick={handleSaveName}
              style={{ padding: '8px 16px' }}>Save</button>
          </div>
        ) : (
          <h2 style={{ fontSize: 22, fontWeight: 800, marginBottom: 4, cursor: 'pointer' }}
            onClick={() => setEditMode(true)}>
            {username} ✏️
          </h2>
        )}

        <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginBottom: 12 }}>
          <span className="badge-pill badge-purple">{title.emoji} {title.title}</span>
          <span className="badge-pill badge-cyan">LVL {currentLevel}</span>
        </div>

        <div className="progress-track" style={{ maxWidth: 250, margin: '0 auto', height: 6 }}>
          <div className="progress-fill" style={{
            width: `${xpProgress.percentage}%`, background: 'var(--gradient-xp)',
          }} />
        </div>
        <div style={{ fontSize: 11, color: 'var(--text-dimmed)', marginTop: 6 }}>
          {Math.round(xpProgress.currentXP)} / {xpProgress.needed} XP to Level {currentLevel + 1}
        </div>

        <div style={{ display: 'flex', justifyContent: 'center', gap: 24, marginTop: 16 }}>
          <div>
            <div className="stat-number" style={{ fontSize: 18, color: 'var(--accent-gold)' }}>{totalXP.toLocaleString()}</div>
            <div style={{ fontSize: 10, color: 'var(--text-dimmed)' }}>Total XP</div>
          </div>
          <div>
            <div className="stat-number" style={{ fontSize: 18 }}>{currentLevel}</div>
            <div style={{ fontSize: 10, color: 'var(--text-dimmed)' }}>Level</div>
          </div>
          <div>
            <div className="stat-number" style={{ fontSize: 18 }}>Day {daysActive}</div>
            <div style={{ fontSize: 10, color: 'var(--text-dimmed)' }}>Active</div>
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {[
          { icon: '🏆', label: 'Achievements & Badges', sub: `${earnedBadges.length} earned`, action: () => setActiveSection('badges') },
          { icon: '📊', label: 'Personal Stats', sub: 'Detailed lifetime stats', action: () => setActiveSection('stats') },
          { icon: '📤', label: 'Export Data', sub: 'Download as JSON', action: () => {
            const data = JSON.stringify(store, null, 2);
            const blob = new Blob([data], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `beastmode_backup_${new Date().toISOString().split('T')[0]}.json`;
            a.click();
          }},
          { icon: '🔄', label: 'Reset Streaks', sub: 'Reset all streaks to 0', action: () => {
            if (window.confirm('Reset all streaks? XP and levels will be kept.')) {
              setState(prev => ({
                ...prev,
                streaks: {
                  overall: { current: 0, best: prev.streaks.overall.best, lastDate: null },
                  challenge: { current: 0, best: prev.streaks.challenge.best, lastDate: null },
                  diary: { current: 0, best: prev.streaks.diary.best, lastDate: null },
                  tasks: { current: 0, best: prev.streaks.tasks.best, lastDate: null },
                }
              }));
            }
          }},
          { icon: '🗑️', label: 'Delete All Data', sub: 'Warning: Cannot undo', action: () => {
            if (window.confirm('DELETE ALL DATA? This cannot be undone!')) {
              if (window.confirm('Are you REALLY sure?')) {
                localStorage.removeItem('beastmode_data');
                window.location.reload();
              }
            }
          }},
        ].map((item, i) => (
          <button key={i} className="glass-card" onClick={item.action} style={{
            padding: '16px 20px', display: 'flex', alignItems: 'center', gap: 14,
            cursor: 'pointer', border: '1px solid var(--border-color)',
            width: '100%', textAlign: 'left',
          }}>
            <span style={{ fontSize: 22 }}>{item.icon}</span>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 14, fontWeight: 600 }}>{item.label}</div>
              <div style={{ fontSize: 12, color: 'var(--text-dimmed)' }}>{item.sub}</div>
            </div>
            <span style={{ color: 'var(--text-dimmed)' }}>→</span>
          </button>
        ))}
      </div>

      <div style={{ textAlign: 'center', padding: '32px 16px', color: 'var(--text-dimmed)' }}>
        <div style={{ fontSize: 24, marginBottom: 4 }}>🔥</div>
        <div style={{ fontSize: 13, fontWeight: 600 }}>Beast Mode v2.0</div>
        <div style={{ fontSize: 11, marginTop: 4 }}>Level up your life, every single day.</div>
      </div>
    </div>
  );
}