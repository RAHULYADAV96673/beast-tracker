import React from 'react';
import { useStore } from '../store/useStore';

export default function Dashboard({ setActiveTab, setSubScreen }) {
  const store = useStore();
  const {
    username, avatar, totalXP, currentLevel, goal, startDate,
    challenges, dailyTasks, diaryEntries, streaks, xpLog,
    getTitle, getSeedStage, getGreeting, getXPProgress, getTodayStr
  } = store;

  const title = getTitle();
  const seed = getSeedStage();
  const greeting = getGreeting();
  const xpProgress = getXPProgress();
  const today = getTodayStr();

  const activeChallenges = challenges.filter(c => c.status === 'active');
  const todayTasks = dailyTasks.filter(t => t.isActive);
  const completedTodayTasks = todayTasks.filter(t => t.completedDates?.includes(today));
  const todayDiary = diaryEntries.find(e => e.date === today);

  const daysActive = Math.max(1,
    Math.ceil((new Date() - new Date(startDate)) / (1000 * 60 * 60 * 24)) + 1
  );

  const recentXP = xpLog.slice(0, 5);

  const maxStreak = Math.max(
    streaks.overall.current,
    streaks.challenge.current,
    streaks.diary.current,
    streaks.tasks.current
  );

  return (
    <div className="page-content">
      {/* Premium Animations CSS */}
      <style>{`
        @keyframes flameMove {
          0%, 100% { transform: translateY(0) scale(1); opacity: 0.9; }
          50% { transform: translateY(-3px) scale(1.05); opacity: 1; }
        }
        
        @keyframes glowPulse {
          0%, 100% { 
            text-shadow: 0 0 20px rgba(255,107,53,0.4),
                         0 0 40px rgba(255,71,87,0.2);
          }
          50% { 
            text-shadow: 0 0 30px rgba(255,107,53,0.7),
                         0 0 50px rgba(255,71,87,0.4);
          }
        }
        
        @keyframes streakBadgePulse {
          0%, 100% { transform: scale(1); box-shadow: 0 4px 16px rgba(255,107,53,0.4); }
          50% { transform: scale(1.05); box-shadow: 0 6px 24px rgba(255,107,53,0.6); }
        }
        
        @keyframes sparkle {
          0%, 100% { opacity: 0; transform: translateY(0) scale(0.8); }
          50% { opacity: 1; transform: translateY(-10px) scale(1.2); }
        }
        
        .level-display {
          position: relative;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          padding: 16px 32px;
        }
        
        .level-number-clean {
          font-size: 84px;
          font-weight: 900;
          color: white;
          line-height: 1;
          position: relative;
          z-index: 2;
          animation: glowPulse 2.5s ease-in-out infinite;
          font-family: 'JetBrains Mono', monospace;
          letter-spacing: -2px;
        }
        
        .flame-icon {
          font-size: 32px;
          margin-right: 12px;
          animation: flameMove 1.5s ease-in-out infinite;
          display: inline-block;
          filter: drop-shadow(0 0 10px rgba(255,107,53,0.6));
        }
        
        .streak-badge-clean {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 8px 16px;
          background: linear-gradient(135deg, #FF6B35, #FF4757);
          border-radius: 20px;
          color: white;
          font-weight: 800;
          font-size: 14px;
          margin-top: 12px;
          animation: streakBadgePulse 2s ease-in-out infinite;
          border: 2px solid rgba(255,255,255,0.15);
        }
        
        .sparkle-particle {
          position: absolute;
          font-size: 12px;
          animation: sparkle 2s ease-in-out infinite;
          pointer-events: none;
        }
      `}</style>

      {/* Header */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        marginBottom: 8, paddingTop: 8,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div className="avatar">{avatar}</div>
          <div>
            <div style={{ fontSize: 16, fontWeight: 700 }}>
              {greeting}, {username} 👋
            </div>
            <div style={{ fontSize: 12, color: 'var(--text-dimmed)' }}>
              {new Date().toLocaleDateString('en-US', {
                weekday: 'long', month: 'short', day: 'numeric', year: 'numeric'
              })}
            </div>
          </div>
        </div>
        <div style={{ fontSize: 20 }}>🔔</div>
      </div>

      {/* Hero XP Card - CLEAN DESIGN */}
      <div className="gradient-card" style={{
        padding: 24, marginBottom: 16, marginTop: 12,
        background: 'linear-gradient(135deg, rgba(108,99,255,0.25), rgba(255,101,132,0.12))',
        position: 'relative', overflow: 'hidden',
      }}>
        {/* Subtle bg effect */}
        <div style={{
          position: 'absolute', top: -50, right: -50, width: 200, height: 200,
          background: maxStreak > 0
            ? 'radial-gradient(circle, rgba(255,107,53,0.12) 0%, transparent 70%)'
            : 'radial-gradient(circle, rgba(108,99,255,0.15) 0%, transparent 70%)',
          borderRadius: '50%',
        }} />

        {/* Top Row: Title + Level Badge */}
        <div style={{
          display: 'flex', justifyContent: 'space-between',
          alignItems: 'center', marginBottom: 20,
          position: 'relative', zIndex: 2,
        }}>
          <span className="badge-pill badge-purple">{title.emoji} {title.title}</span>
          <span className="badge-pill badge-cyan">LVL {currentLevel}</span>
        </div>

        {/* CENTER: Level Display with Fire */}
        <div style={{
          textAlign: 'center', marginBottom: 20, position: 'relative',
        }}>
          <div style={{
            fontSize: 11, color: 'var(--text-dimmed)',
            letterSpacing: 3, textTransform: 'uppercase',
            marginBottom: 8, fontWeight: 700,
          }}>
            LEVEL
          </div>

          {/* Level with Fire Icon */}
          <div className="level-display">
            {/* Sparkles */}
            {maxStreak > 0 && (
              <>
                <span className="sparkle-particle" style={{
                  top: '10%', left: '15%', animationDelay: '0s',
                  color: '#FFD700',
                }}>✨</span>
                <span className="sparkle-particle" style={{
                  top: '15%', right: '15%', animationDelay: '0.7s',
                  color: '#FF6B35',
                }}>✨</span>
                <span className="sparkle-particle" style={{
                  bottom: '10%', left: '20%', animationDelay: '1.3s',
                  color: '#FFD700',
                }}>⭐</span>
              </>
            )}

            {/* Fire Icon (if streak active) */}
            {maxStreak > 0 && (
              <span className="flame-icon">🔥</span>
            )}

            {/* Level Number */}
            <span className="level-number-clean">
              {currentLevel}
            </span>
          </div>

          {/* Streak Badge Below */}
          {maxStreak > 0 ? (
            <div className="streak-badge-clean">
              <span style={{ animation: 'flameMove 1.2s ease-in-out infinite' }}>🔥</span>
              <span>{maxStreak} Day Streak</span>
            </div>
          ) : (
            <div style={{
              marginTop: 8,
              fontSize: 12,
              color: 'var(--text-dimmed)',
              fontWeight: 600,
            }}>
              Complete a task to start streak 💪
            </div>
          )}
        </div>

        {/* XP Progress Bar */}
        <div style={{ marginBottom: 16, position: 'relative', zIndex: 2 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
            <span className="stat-number" style={{ fontSize: 13, color: 'var(--accent-gold)', fontWeight: 700 }}>
              {Math.round(xpProgress.currentXP)} / {xpProgress.needed} XP
            </span>
            <span style={{ fontSize: 12, color: 'var(--text-dimmed)', fontWeight: 600 }}>
              {Math.round(xpProgress.percentage)}%
            </span>
          </div>
          <div className="progress-track" style={{ height: 10, borderRadius: 6 }}>
            <div className="progress-fill" style={{
              width: `${xpProgress.percentage}%`,
              background: 'var(--gradient-xp)',
              borderRadius: 6,
            }} />
          </div>
        </div>

        {/* Bottom Stats Row */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr 1fr',
          gap: 12,
          paddingTop: 16,
          borderTop: '1px solid rgba(255,255,255,0.08)',
          position: 'relative', zIndex: 2,
        }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 18 }}>⚡</div>
            <div className="stat-number" style={{
              fontSize: 16, color: 'var(--accent-gold)',
              fontWeight: 800, marginTop: 2,
            }}>
              {totalXP.toLocaleString()}
            </div>
            <div style={{ fontSize: 10, color: 'var(--text-dimmed)', marginTop: 2, fontWeight: 600 }}>
              TOTAL XP
            </div>
          </div>

          <div style={{
            textAlign: 'center',
            borderLeft: '1px solid rgba(255,255,255,0.08)',
            borderRight: '1px solid rgba(255,255,255,0.08)',
          }}>
            <div style={{ fontSize: 18 }}>🔥</div>
            <div className="stat-number" style={{
              fontSize: 16, color: 'var(--accent-orange)',
              fontWeight: 800, marginTop: 2,
            }}>
              {maxStreak}
            </div>
            <div style={{ fontSize: 10, color: 'var(--text-dimmed)', marginTop: 2, fontWeight: 600 }}>
              STREAK
            </div>
          </div>

          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 18 }}>📅</div>
            <div className="stat-number" style={{
              fontSize: 16,
              fontWeight: 800, marginTop: 2,
            }}>
              {daysActive}
            </div>
            <div style={{ fontSize: 10, color: 'var(--text-dimmed)', marginTop: 2, fontWeight: 600 }}>
              DAY ACTIVE
            </div>
          </div>
        </div>
      </div>

      {/* Seed Growth */}
      <div className="glass-card" style={{
        padding: 20, marginBottom: 16, textAlign: 'center',
        borderColor: 'rgba(0,217,163,0.2)',
      }}>
        <div style={{ fontSize: 12, color: 'var(--text-dimmed)', letterSpacing: 1, marginBottom: 8, textTransform: 'uppercase' }}>
          Your Journey
        </div>
        <div style={{ fontSize: 48, marginBottom: 4 }}>{seed.emoji}</div>
        <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--accent-green)', marginBottom: 8 }}>
          {seed.label}
        </div>
        {goal && (
          <div style={{
            fontSize: 12, color: 'var(--text-secondary)',
            padding: '8px 12px', background: 'rgba(0,217,163,0.08)',
            borderRadius: 8, display: 'inline-block',
          }}>
            🎯 {goal}
          </div>
        )}
      </div>

      {/* Streaks Row */}
      <div className="section-header">
        <span className="section-title">Streaks</span>
      </div>
      <div style={{
        display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 4, marginBottom: 16,
        scrollbarWidth: 'none', msOverflowStyle: 'none',
      }}>
        {[
          { key: 'overall', label: 'Overall', icon: '🔥', color: 'var(--accent-orange)' },
          { key: 'challenge', label: 'Challenge', icon: '🎯', color: 'var(--accent-purple)' },
          { key: 'diary', label: 'Diary', icon: '📓', color: 'var(--accent-green)' },
          { key: 'tasks', label: 'Tasks', icon: '✅', color: 'var(--accent-cyan)' },
        ].map(s => (
          <div key={s.key} className="glass-card" style={{
            padding: '14px 16px', minWidth: 100, textAlign: 'center', flexShrink: 0,
          }}>
            <span style={{
              fontSize: 20,
              display: 'inline-block',
              animation: streaks[s.key].current > 0 ? 'flameMove 1.5s ease-in-out infinite' : 'none',
            }}>
              {s.icon}
            </span>
            <div className="stat-number" style={{
              fontSize: 24, color: s.color, marginTop: 4,
              fontWeight: 800,
            }}>
              {streaks[s.key].current}
            </div>
            <div style={{ fontSize: 10, color: 'var(--text-dimmed)', marginTop: 2 }}>{s.label}</div>
            <div style={{ fontSize: 9, color: 'var(--text-dimmed)' }}>Best: {streaks[s.key].best}</div>
          </div>
        ))}
      </div>

      {/* Today's Progress */}
      <div className="section-header">
        <span className="section-title">Today's Progress ⚡</span>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 16 }}>
        <div className="glass-card" style={{ padding: 16, cursor: 'pointer' }}
          onClick={() => { setActiveTab('study'); setSubScreen('challenges'); }}>
          <div style={{ fontSize: 12, color: 'var(--text-dimmed)', marginBottom: 8, fontWeight: 600 }}>
            🎯 Challenges
          </div>
          <div className="stat-number" style={{ fontSize: 22, marginBottom: 4 }}>
            {activeChallenges.filter(c => c.dailyLogs.find(l => l.date === today && l.completed)).length}/{activeChallenges.length}
          </div>
          <div className="progress-track">
            <div className="progress-fill" style={{
              width: activeChallenges.length > 0
                ? `${(activeChallenges.filter(c => c.dailyLogs.find(l => l.date === today && l.completed)).length / activeChallenges.length) * 100}%`
                : '0%',
              background: 'var(--gradient-hero)',
            }} />
          </div>
        </div>

        <div className="glass-card" style={{ padding: 16, cursor: 'pointer' }}
          onClick={() => { setActiveTab('diary'); setSubScreen('tasks'); }}>
          <div style={{ fontSize: 12, color: 'var(--text-dimmed)', marginBottom: 8, fontWeight: 600 }}>
            ✅ Tasks
          </div>
          <div className="stat-number" style={{ fontSize: 22, marginBottom: 4 }}>
            {completedTodayTasks.length}/{todayTasks.length}
          </div>
          <div className="progress-track">
            <div className="progress-fill" style={{
              width: todayTasks.length > 0
                ? `${(completedTodayTasks.length / todayTasks.length) * 100}%`
                : '0%',
              background: 'var(--gradient-success)',
            }} />
          </div>
        </div>

        <div className="glass-card" style={{ padding: 16, cursor: 'pointer' }}
          onClick={() => { setActiveTab('diary'); setSubScreen('diary'); }}>
          <div style={{ fontSize: 12, color: 'var(--text-dimmed)', marginBottom: 8, fontWeight: 600 }}>
            📓 Diary
          </div>
          <div style={{ fontSize: 18, fontWeight: 700 }}>
            {todayDiary ? '✅ Written' : '📝 Not Yet'}
          </div>
          {todayDiary && (
            <div style={{ fontSize: 20, marginTop: 4 }}>
              {todayDiary.mood === 'happy' ? '😊' :
                todayDiary.mood === 'amazing' ? '🤩' :
                  todayDiary.mood === 'okay' ? '😐' :
                    todayDiary.mood === 'sad' ? '😢' : '😡'}
            </div>
          )}
        </div>

        <div className="glass-card" style={{ padding: 16 }}>
          <div style={{ fontSize: 12, color: 'var(--text-dimmed)', marginBottom: 8, fontWeight: 600 }}>
            ⚡ XP Today
          </div>
          <div className="stat-number" style={{ fontSize: 22, color: 'var(--accent-gold)' }}>
            +{xpLog.filter(l => l.timestamp.startsWith(today)).reduce((sum, l) => sum + l.amount, 0)}
          </div>
          <div style={{ fontSize: 10, color: 'var(--text-dimmed)', marginTop: 4 }}>Earned today</div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="section-header">
        <span className="section-title">Quick Actions</span>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8, marginBottom: 16 }}>
        {[
          { icon: '➕', label: 'Add Task', action: () => { setActiveTab('diary'); setSubScreen('tasks'); } },
          { icon: '🎯', label: 'Challenge', action: () => { setActiveTab('study'); setSubScreen('challenges'); } },
          { icon: '📝', label: 'Diary', action: () => { setActiveTab('diary'); setSubScreen('diary'); } },
          { icon: '📋', label: 'Backlog', action: () => { setActiveTab('study'); setSubScreen('backlog'); } },
        ].map((item, i) => (
          <button key={i} className="glass-card" onClick={item.action} style={{
            padding: '14px 4px', textAlign: 'center', border: '1px solid var(--border-color)',
            cursor: 'pointer', transition: 'all 0.2s',
          }}>
            <div style={{ fontSize: 22, marginBottom: 4 }}>{item.icon}</div>
            <div style={{ fontSize: 10, fontWeight: 600, color: 'var(--text-dimmed)' }}>{item.label}</div>
          </button>
        ))}
      </div>

      {/* Recent XP */}
      {recentXP.length > 0 && (
        <>
          <div className="section-header">
            <span className="section-title">Recent XP ⚡</span>
          </div>
          <div className="glass-card" style={{ padding: 4, marginBottom: 16 }}>
            {recentXP.map((log, i) => (
              <div key={log.id} style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                padding: '12px 16px',
                borderBottom: i < recentXP.length - 1 ? '1px solid var(--border-color)' : 'none',
              }}>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>{log.activityName}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-dimmed)' }}>
                    {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
                <span className="stat-number" style={{
                  color: log.amount > 0 ? 'var(--accent-gold)' : 'var(--accent-red)',
                  fontSize: 14
                }}>
                  {log.amount > 0 ? '+' : ''}{log.amount} XP
                </span>
              </div>
            ))}
          </div>
        </>
      )}

      <div style={{
        textAlign: 'center', padding: '24px 16px',
        borderTop: '1px solid var(--border-color)', marginTop: 8,
      }}>
        <p style={{ fontSize: 13, color: 'var(--text-dimmed)', fontStyle: 'italic', lineHeight: 1.6 }}>
          "Every expert was once a beginner. Every pro was once an amateur. Keep going. 🔥"
        </p>
      </div>
    </div>
  );
}