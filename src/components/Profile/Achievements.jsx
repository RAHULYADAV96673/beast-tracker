import React from 'react';
import { useStore } from '../../store/useStore';

export default function Achievements() {
  const { BADGES, earnedBadges, challenges, backlogs, diaryEntries,
    streaks, totalXP, currentLevel, xpLog } = useStore();

  const getProgress = (badge) => {
    const stats = {
      tasks_completed: xpLog.filter(l => l.source === 'task').length,
      challenges_completed: challenges.filter(c => c.status === 'completed').length,
      diary_entries: diaryEntries.length,
      overall_streak: streaks.overall.current,
      level: currentLevel,
      total_xp: totalXP,
      backlogs_completed: backlogs.filter(b => b.status === 'completed').length,
    };
    return Math.min(stats[badge.requirement] || 0, badge.target);
  };

  const earned = BADGES.filter(b => earnedBadges.includes(b.id));
  const locked = BADGES.filter(b => !earnedBadges.includes(b.id));

  return (
    <div>
      <h2 style={{ fontSize: 24, fontWeight: 800, marginBottom: 4 }}>🏆 Achievements</h2>
      <p style={{ fontSize: 13, color: 'var(--text-dimmed)', marginBottom: 20 }}>
        {earned.length} / {BADGES.length} badges earned
      </p>

      <div className="progress-track" style={{ marginBottom: 24, height: 8 }}>
        <div className="progress-fill" style={{
          width: `${(earned.length / BADGES.length) * 100}%`,
          background: 'var(--gradient-xp)',
        }} />
      </div>

      {earned.length > 0 && (
        <>
          <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 12 }}>✨ Earned</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 24 }}>
            {earned.map(b => (
              <div key={b.id} className="glass-card" style={{
                padding: 16, textAlign: 'center',
                border: '1px solid rgba(255,215,0,0.2)',
                background: 'rgba(255,215,0,0.05)',
              }}>
                <div style={{ fontSize: 32, marginBottom: 4 }}>{b.emoji}</div>
                <div style={{ fontSize: 13, fontWeight: 700 }}>{b.name}</div>
                <div style={{ fontSize: 11, color: 'var(--accent-gold)', marginTop: 2 }}>✅ Earned</div>
              </div>
            ))}
          </div>
        </>
      )}

      <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 12 }}>🔒 Locked</h3>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
        {locked.map(b => {
          const progress = getProgress(b);
          const pct = (progress / b.target) * 100;
          return (
            <div key={b.id} className="glass-card" style={{
              padding: 16, textAlign: 'center', opacity: 0.5,
            }}>
              <div style={{ fontSize: 32, marginBottom: 4, filter: 'grayscale(100%)' }}>{b.emoji}</div>
              <div style={{ fontSize: 13, fontWeight: 700 }}>{b.name}</div>
              <div style={{ fontSize: 10, color: 'var(--text-dimmed)', marginTop: 2, marginBottom: 6 }}>{b.desc}</div>
              <div className="progress-track" style={{ height: 4 }}>
                <div className="progress-fill" style={{
                  width: `${pct}%`, background: 'var(--accent-purple)',
                }} />
              </div>
              <div style={{ fontSize: 10, color: 'var(--text-dimmed)', marginTop: 4 }}>{progress}/{b.target}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}