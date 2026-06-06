import React, { useState } from 'react';
import { useStore } from '../../store/useStore';

export default function Challenges() {
  const store = useStore();
  const { challenges, addChallenge, deleteChallenge, getTodayStr, setState, addXP, showXPFloat, showToast } = store;
  const [showCreate, setShowCreate] = useState(false);
  const [filterCategory, setFilterCategory] = useState('all');
  const [name, setName] = useState('');
  const [shortName, setShortName] = useState('');
  const [duration, setDuration] = useState('30');
  const [customDays, setCustomDays] = useState('');
  const [dailyTask, setDailyTask] = useState('');
  const [category, setCategory] = useState('Study');
  const [customCategory, setCustomCategory] = useState('');
  const [showCustomInput, setShowCustomInput] = useState(false);
  const [emoji, setEmoji] = useState('💧');

  const today = getTodayStr();
  const active = challenges.filter(c => c.status === 'active');

  const filteredChallenges = filterCategory === 'all'
    ? active
    : active.filter(c => c.category === filterCategory);

  const maxDays = Math.max(...active.map(c => c.totalDays), 30);
  const categories = [...new Set(active.map(c => c.category))];

  const handleCreate = () => {
    if (!name.trim()) {
      alert('Please enter a challenge name!');
      return;
    }
    const totalDays = duration === 'custom' ? parseInt(customDays) || 30 : parseInt(duration);
    const finalCategory = showCustomInput && customCategory.trim() ? customCategory.trim() : category;

    addChallenge({
      name: name.trim(),
      shortName: shortName.trim() || name.trim().toUpperCase(),
      description: '',
      category: finalCategory,
      emoji,
      durationType: duration,
      totalDays,
      dailyTaskDescription: dailyTask.trim() || 'Complete daily task',
    });
    setName(''); setShortName(''); setDuration('30'); setDailyTask('');
    setCustomCategory(''); setShowCustomInput(false);
    setShowCreate(false);
  };

  // 3-STATE TOGGLE: blank → done → missed → blank
  const toggleCellState = (challenge, dayNum) => {
    const todayDayNum = getTodayDayNum(challenge);
    // Only allow editing today or past days
    if (dayNum > todayDayNum) return;

    const dayDate = new Date(challenge.startDate);
    dayDate.setDate(dayDate.getDate() + dayNum - 1);
    const dateStr = dayDate.toISOString().split('T')[0];

    const existingLog = challenge.dailyLogs.find(l => l.date === dateStr);

    setState(prev => {
      const updatedChallenges = prev.challenges.map(c => {
        if (c.id !== challenge.id) return c;

        let newLogs = [...c.dailyLogs];
        let xpChange = 0;

        if (!existingLog) {
          // BLANK → DONE
          newLogs.push({ date: dateStr, dayNumber: dayNum, completed: true, xpEarned: 10 });
          xpChange = 10;
        } else if (existingLog.completed === true) {
          // DONE → MISSED
          newLogs = newLogs.map(l =>
            l.date === dateStr ? { ...l, completed: false, xpEarned: 0 } : l
          );
          xpChange = -10;
        } else {
          // MISSED → BLANK
          newLogs = newLogs.filter(l => l.date !== dateStr);
          xpChange = 0;
        }

        // Recalculate streak
        const sortedLogs = newLogs.filter(l => l.completed).sort((a, b) => new Date(b.date) - new Date(a.date));
        let currentStreak = 0;
        const todayStr = getTodayStr();
        let checkDate = new Date(todayStr);

        for (let i = 0; i < sortedLogs.length; i++) {
          const checkDateStr = checkDate.toISOString().split('T')[0];
          if (sortedLogs[i].date === checkDateStr) {
            currentStreak++;
            checkDate.setDate(checkDate.getDate() - 1);
          } else if (new Date(sortedLogs[i].date) < new Date(checkDateStr)) {
            break;
          }
        }

        const completedCount = newLogs.filter(l => l.completed).length;

        return {
          ...c,
          dailyLogs: newLogs,
          streak: {
            current: currentStreak,
            best: Math.max(c.streak.best, currentStreak),
          },
          totalXPEarned: Math.max(0, c.totalXPEarned + xpChange),
          status: completedCount >= c.totalDays ? 'completed' : 'active',
        };
      });

      return { ...prev, challenges: updatedChallenges };
    });

    // Handle XP
    if (!existingLog) {
      // Adding XP for done
      addXP(10, 'challenge', 'Daily challenge task');
      showXPFloat(10, window.innerWidth / 2, window.innerHeight / 2);
      showToast('✅ Task complete! +10 XP');
    } else if (existingLog.completed === true) {
      // Removing XP for changing to missed
      setState(prev => ({
        ...prev,
        totalXP: Math.max(0, prev.totalXP - 10),
        xpLog: [{
          id: 'undo_' + Date.now(),
          amount: -10,
          source: 'challenge',
          activityName: 'Challenge unchecked',
          timestamp: new Date().toISOString(),
        }, ...prev.xpLog].slice(0, 100),
      }));
      showToast('❌ Marked as missed (-10 XP)', 'warning');
    } else {
      showToast('✓ Cleared');
    }
  };

  const getDayPercentage = (dayNum) => {
    if (filteredChallenges.length === 0) return 0;
    let completed = 0;
    let total = 0;
    filteredChallenges.forEach(c => {
      if (dayNum <= c.totalDays) {
        total++;
        const dayDate = new Date(c.startDate);
        dayDate.setDate(dayDate.getDate() + dayNum - 1);
        const dateStr = dayDate.toISOString().split('T')[0];
        const log = c.dailyLogs.find(l => l.date === dateStr);
        if (log && log.completed) completed++;
      }
    });
    return total > 0 ? Math.round((completed / total) * 100) : 0;
  };

  const getOverallPercentage = () => {
    if (filteredChallenges.length === 0) return 0;
    let totalDays = 0;
    let completedDays = 0;
    filteredChallenges.forEach(c => {
      totalDays += c.totalDays;
      completedDays += c.dailyLogs.filter(l => l.completed).length;
    });
    return totalDays > 0 ? Math.round((completedDays / totalDays) * 100) : 0;
  };

  const getTodayDayNum = (challenge) => {
    const start = new Date(challenge.startDate);
    const todayDate = new Date(today);
    const diff = Math.floor((todayDate - start) / (1000 * 60 * 60 * 24)) + 1;
    return diff;
  };

  const getDayState = (challenge, dayNum) => {
    const dayDate = new Date(challenge.startDate);
    dayDate.setDate(dayDate.getDate() + dayNum - 1);
    const dateStr = dayDate.toISOString().split('T')[0];
    const log = challenge.dailyLogs.find(l => l.date === dateStr);

    if (!log) return 'blank';
    if (log.completed) return 'done';
    return 'missed';
  };

  const isDayToday = (challenge, dayNum) => {
    return getTodayDayNum(challenge) === dayNum;
  };

  const isDayFuture = (challenge, dayNum) => {
    return getTodayDayNum(challenge) < dayNum;
  };

  const EMOJIS = ['💧', '🍎', '📚', '💻', '🏋️', '🧠', '✍️', '🎨', '🎵', '🏃', '🧘', '☀️', '🌙', '⏰', '🎯', '💪', '🥗', '😴', '📖', '✏️', '🔥', '⚡', '🌟', '🏆'];
  const CATEGORIES = ['Study', 'Fitness', 'Habit', 'Skill', 'Health'];

  return (
    <div>
      {/* BIG ADD BUTTON */}
      <button onClick={() => setShowCreate(true)} style={{
        width: '100%',
        padding: '16px',
        marginBottom: 14,
        background: 'linear-gradient(135deg, #6C63FF, #FF6584)',
        border: 'none',
        borderRadius: 14,
        color: 'white',
        fontSize: 15,
        fontWeight: 800,
        cursor: 'pointer',
        boxShadow: '0 8px 24px rgba(108,99,255,0.4)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 10,
      }}>
        ➕ Add New Challenge
      </button>

      {/* Help Tip */}
      <div className="glass-card" style={{
        padding: '10px 14px', marginBottom: 12,
        background: 'rgba(0,217,255,0.05)',
        borderLeft: '3px solid var(--accent-cyan)',
      }}>
        <div style={{ fontSize: 11, color: 'var(--text-secondary)', lineHeight: 1.5 }}>
          💡 <strong>Tap cell to toggle:</strong> Blank → ✓ Done → ✗ Missed → Blank
        </div>
      </div>

      {/* Overall Progress */}
      <div className="glass-card" style={{
        padding: '14px 18px',
        marginBottom: 14,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        background: 'linear-gradient(135deg, rgba(108,99,255,0.08), rgba(255,101,132,0.04))',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flex: 1 }}>
          <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-secondary)' }}>
            Overall
          </span>
          <div className="progress-track" style={{ flex: 1, maxWidth: 200, height: 8 }}>
            <div className="progress-fill" style={{
              width: `${getOverallPercentage()}%`,
              background: 'var(--gradient-success)',
            }} />
          </div>
        </div>
        <span className="stat-number" style={{
          fontSize: 16, color: 'var(--accent-green)', fontWeight: 800,
        }}>
          {getOverallPercentage()}%
        </span>
      </div>

      {/* Category Filter */}
      {categories.length > 0 && (
        <div style={{
          display: 'flex', gap: 6, marginBottom: 14, overflowX: 'auto',
          scrollbarWidth: 'none', paddingBottom: 4,
        }}>
          <button onClick={() => setFilterCategory('all')} style={{
            background: filterCategory === 'all' ? 'rgba(108,99,255,0.2)' : 'var(--bg-card)',
            border: filterCategory === 'all' ? '1px solid var(--accent-purple)' : '1px solid var(--border-color)',
            color: filterCategory === 'all' ? 'var(--accent-purple)' : 'var(--text-secondary)',
            borderRadius: 10, padding: '8px 14px', fontSize: 12, fontWeight: 700,
            cursor: 'pointer', flexShrink: 0,
          }}>
            🔥 ALL
          </button>
          {categories.map(cat => (
            <button key={cat} onClick={() => setFilterCategory(cat)} style={{
              background: filterCategory === cat ? 'rgba(108,99,255,0.2)' : 'var(--bg-card)',
              border: filterCategory === cat ? '1px solid var(--accent-purple)' : '1px solid var(--border-color)',
              color: filterCategory === cat ? 'var(--accent-purple)' : 'var(--text-secondary)',
              borderRadius: 10, padding: '8px 14px', fontSize: 12, fontWeight: 700,
              cursor: 'pointer', flexShrink: 0, textTransform: 'uppercase',
            }}>
              {cat}
            </button>
          ))}
        </div>
      )}

      {/* Empty State */}
      {filteredChallenges.length === 0 ? (
        <div className="empty-state">
          <span className="empty-state-emoji">🎯</span>
          <div className="empty-state-title">No Challenges Yet</div>
          <div className="empty-state-text">Click "Add New Challenge" above to start!</div>
        </div>
      ) : (
        /* Grid Table */
        <div className="glass-card" style={{
          padding: 0, overflow: 'hidden',
          borderLeft: '2px solid var(--accent-purple)',
        }}>
          <div style={{ overflowX: 'auto', overflowY: 'auto', maxHeight: '60vh' }}>
            <table style={{
              width: '100%',
              borderCollapse: 'separate',
              borderSpacing: 0,
              minWidth: 'max-content',
            }}>
              <thead>
                <tr style={{
                  background: 'rgba(108,99,255,0.08)',
                  position: 'sticky', top: 0, zIndex: 10,
                }}>
                  <th style={{
                    padding: '12px 16px',
                    fontSize: 11, fontWeight: 800,
                    color: 'var(--accent-purple)',
                    letterSpacing: 1, textTransform: 'uppercase',
                    borderBottom: '2px solid var(--accent-purple)',
                    background: 'rgba(10,10,15,0.95)',
                    position: 'sticky', left: 0, zIndex: 11,
                    minWidth: 50,
                  }}>
                    D
                  </th>
                  {filteredChallenges.map(c => (
                    <th key={c.id} style={{
                      padding: '12px 10px',
                      fontSize: 10, fontWeight: 800,
                      color: 'var(--accent-purple)',
                      letterSpacing: 0.5, textTransform: 'uppercase',
                      borderBottom: '2px solid var(--accent-purple)',
                      minWidth: 90, textAlign: 'center',
                      whiteSpace: 'nowrap',
                    }}
                    title={c.name}>
                      {c.emoji} {c.shortName || c.name.toUpperCase()}
                    </th>
                  ))}
                  <th style={{
                    padding: '12px 12px',
                    fontSize: 11, fontWeight: 800,
                    color: 'var(--accent-green)',
                    letterSpacing: 1,
                    borderBottom: '2px solid var(--accent-green)',
                    background: 'rgba(0,217,163,0.08)',
                    minWidth: 60, textAlign: 'center',
                    position: 'sticky', right: 0, zIndex: 11,
                  }}>
                    %
                  </th>
                </tr>
              </thead>

              <tbody>
                {Array.from({ length: maxDays }, (_, i) => {
                  const dayNum = i + 1;
                  const isAnyToday = filteredChallenges.some(c => getTodayDayNum(c) === dayNum);
                  const dayPct = getDayPercentage(dayNum);

                  return (
                    <tr key={dayNum} style={{
                      background: isAnyToday ? 'rgba(108,99,255,0.12)' : 'transparent',
                    }}>
                      <td style={{
                        padding: '10px 16px',
                        fontSize: 13, fontWeight: 700,
                        color: isAnyToday ? 'var(--accent-purple)' : 'var(--text-secondary)',
                        textAlign: 'center',
                        borderBottom: '1px solid rgba(255,255,255,0.04)',
                        background: isAnyToday
                          ? 'rgba(108,99,255,0.15)'
                          : 'rgba(10,10,15,0.95)',
                        position: 'sticky', left: 0, zIndex: 5,
                      }}>
                        {dayNum}
                      </td>

                      {filteredChallenges.map(c => {
                        const state = getDayState(c, dayNum);
                        const isToday = isDayToday(c, dayNum);
                        const isFuture = isDayFuture(c, dayNum);
                        const isValidDay = dayNum <= c.totalDays;

                        return (
                          <td key={c.id} style={{
                            padding: '8px',
                            textAlign: 'center',
                            borderBottom: '1px solid rgba(255,255,255,0.04)',
                          }}>
                            {!isValidDay ? (
                              <div style={{
                                width: 32, height: 32, margin: '0 auto',
                                borderRadius: 6,
                                background: 'rgba(255,255,255,0.02)',
                                opacity: 0.3,
                              }} />
                            ) : (
                              <div
                                onClick={() => !isFuture && toggleCellState(c, dayNum)}
                                style={{
                                  width: 32, height: 32, margin: '0 auto',
                                  borderRadius: 6,
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  cursor: isFuture ? 'not-allowed' : 'pointer',
                                  background: state === 'done'
                                    ? 'var(--gradient-success)'
                                    : state === 'missed'
                                      ? 'rgba(255,71,87,0.2)'
                                      : isToday
                                        ? 'rgba(255,179,71,0.15)'
                                        : 'rgba(255,255,255,0.04)',
                                  border: state === 'done'
                                    ? '1px solid var(--accent-green)'
                                    : state === 'missed'
                                      ? '1px solid var(--accent-red)'
                                      : isToday
                                        ? '1px dashed var(--accent-amber)'
                                        : '1px dashed rgba(255,255,255,0.1)',
                                  transition: 'all 0.2s',
                                  fontSize: 14, fontWeight: 700,
                                  color: state === 'done'
                                    ? 'white'
                                    : state === 'missed'
                                      ? 'var(--accent-red)'
                                      : 'var(--text-dimmed)',
                                  boxShadow: state === 'done'
                                    ? '0 4px 12px rgba(0,217,163,0.3)'
                                    : state === 'missed'
                                      ? '0 4px 12px rgba(255,71,87,0.2)'
                                      : 'none',
                                  opacity: isFuture ? 0.4 : 1,
                                }}
                                title={
                                  isFuture ? 'Future day'
                                    : state === 'done' ? 'Click to mark missed'
                                      : state === 'missed' ? 'Click to clear'
                                        : 'Click to mark done'
                                }
                              >
                                {state === 'done' ? '✓' : state === 'missed' ? '✗' : '·'}
                              </div>
                            )}
                          </td>
                        );
                      })}

                      <td style={{
                        padding: '10px 12px',
                        textAlign: 'center',
                        borderBottom: '1px solid rgba(255,255,255,0.04)',
                        background: 'rgba(10,10,15,0.95)',
                        position: 'sticky', right: 0, zIndex: 5,
                      }}>
                        <span className="stat-number" style={{
                          fontSize: 13, fontWeight: 800,
                          color: dayPct >= 70
                            ? 'var(--accent-green)'
                            : dayPct >= 40
                              ? 'var(--accent-amber)'
                              : dayPct > 0
                                ? 'var(--accent-orange)'
                                : 'var(--accent-red)',
                        }}>
                          {dayPct}%
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Legend */}
      <div style={{
        display: 'flex', gap: 12, justifyContent: 'center',
        marginTop: 12, flexWrap: 'wrap',
        padding: '10px',
        background: 'rgba(255,255,255,0.02)',
        borderRadius: 10,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <div style={{
            width: 20, height: 20, borderRadius: 4,
            background: 'var(--gradient-success)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: 'white', fontSize: 11, fontWeight: 700,
          }}>✓</div>
          <span style={{ fontSize: 11, color: 'var(--text-dimmed)' }}>Done +10 XP</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <div style={{
            width: 20, height: 20, borderRadius: 4,
            background: 'rgba(255,71,87,0.2)',
            border: '1px solid var(--accent-red)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: 'var(--accent-red)', fontSize: 11, fontWeight: 700,
          }}>✗</div>
          <span style={{ fontSize: 11, color: 'var(--text-dimmed)' }}>Missed</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <div style={{
            width: 20, height: 20, borderRadius: 4,
            background: 'rgba(255,255,255,0.04)',
            border: '1px dashed rgba(255,255,255,0.1)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: 'var(--text-dimmed)', fontSize: 11,
          }}>·</div>
          <span style={{ fontSize: 11, color: 'var(--text-dimmed)' }}>Blank</span>
        </div>
      </div>

      {/* Challenge List Below */}
      {filteredChallenges.length > 0 && (
        <div style={{ marginTop: 16 }}>
          <div className="section-header">
            <span className="section-title">Your Challenges</span>
            <span className="section-link" onClick={() => setShowCreate(true)}>
              + Add More
            </span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {filteredChallenges.map(c => {
              const completedDays = c.dailyLogs.filter(l => l.completed).length;
              const progress = Math.round((completedDays / c.totalDays) * 100);
              return (
                <div key={c.id} className="glass-card" style={{
                  padding: 14,
                  display: 'flex', alignItems: 'center', gap: 12,
                  borderLeft: `3px solid ${progress > 70 ? 'var(--accent-green)' : progress > 30 ? 'var(--accent-purple)' : 'var(--accent-amber)'}`,
                }}>
                  <span style={{ fontSize: 24 }}>{c.emoji}</span>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 700, fontSize: 14 }}>{c.name}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-dimmed)' }}>
                      {c.category} • Day {completedDays}/{c.totalDays} • {progress}% • 🔥 {c.streak.current} • ⚡ {c.totalXPEarned} XP
                    </div>
                  </div>
                  <button onClick={() => {
                    if (window.confirm('Delete this challenge?')) deleteChallenge(c.id);
                  }} style={{
                    background: 'rgba(255,71,87,0.1)', border: 'none',
                    color: 'var(--accent-red)', cursor: 'pointer',
                    padding: '6px 10px', borderRadius: 6,
                    fontSize: 14,
                  }}>🗑️</button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Create Modal */}
      {showCreate && (
        <div className="modal-overlay" onClick={() => setShowCreate(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-handle" />
            <h2 className="modal-title">🎯 New Challenge</h2>

            <div style={{ marginBottom: 14 }}>
              <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-dimmed)', display: 'block', marginBottom: 6, letterSpacing: 0.5 }}>
                FULL NAME *
              </label>
              <input className="input-field" placeholder="e.g., Drink 4L Water"
                value={name} onChange={e => setName(e.target.value)} autoFocus />
            </div>

            <div style={{ marginBottom: 14 }}>
              <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-dimmed)', display: 'block', marginBottom: 6, letterSpacing: 0.5 }}>
                SHORT NAME (shown in grid)
              </label>
              <input className="input-field" placeholder="e.g., WATER, READING, EXERCISE"
                value={shortName} onChange={e => setShortName(e.target.value.toUpperCase())} />
              <div style={{ fontSize: 10, color: 'var(--text-dimmed)', marginTop: 4 }}>
                Tip: 3-10 chars look best in grid
              </div>
            </div>

            <div style={{ marginBottom: 14 }}>
              <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-dimmed)', display: 'block', marginBottom: 6, letterSpacing: 0.5 }}>
                CHOOSE ICON
              </label>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {EMOJIS.map(e => (
                  <button key={e} onClick={() => setEmoji(e)} style={{
                    fontSize: 20, width: 38, height: 38, borderRadius: 8,
                    background: emoji === e ? 'rgba(108,99,255,0.2)' : 'var(--bg-card)',
                    border: emoji === e ? '2px solid var(--accent-purple)' : '1px solid var(--border-color)',
                    cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>{e}</button>
                ))}
              </div>
            </div>

            <div style={{ marginBottom: 14 }}>
              <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-dimmed)', display: 'block', marginBottom: 6, letterSpacing: 0.5 }}>
                DURATION
              </label>
              <div className="pill-row">
                {['7', '21', '30', '50', '100', 'custom'].map(d => (
                  <button key={d} className={`pill ${duration === d ? 'active' : ''}`}
                    onClick={() => setDuration(d)}>
                    {d === 'custom' ? 'Custom' : `${d} Days`}
                  </button>
                ))}
              </div>
              {duration === 'custom' && (
                <input className="input-field" type="number" placeholder="Number of days"
                  value={customDays} onChange={e => setCustomDays(e.target.value)}
                  style={{ marginTop: 8 }} min="7" max="365" />
              )}
            </div>

            {/* CATEGORY - With Custom Option */}
            <div style={{ marginBottom: 14 }}>
              <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-dimmed)', display: 'block', marginBottom: 6, letterSpacing: 0.5 }}>
                CATEGORY
              </label>
              <div className="pill-row">
                {CATEGORIES.map(c => (
                  <button key={c} className={`pill ${!showCustomInput && category === c ? 'active' : ''}`}
                    onClick={() => { setCategory(c); setShowCustomInput(false); }}>
                    {c}
                  </button>
                ))}
                <button className={`pill ${showCustomInput ? 'active' : ''}`}
                  onClick={() => setShowCustomInput(true)}>
                  ✏️ Custom
                </button>
              </div>

              {/* Custom Category Input */}
              {showCustomInput && (
                <div style={{ marginTop: 10 }}>
                  <input className="input-field"
                    placeholder="Type your custom category name..."
                    value={customCategory}
                    onChange={e => setCustomCategory(e.target.value)}
                    autoFocus
                    style={{
                      borderColor: 'var(--accent-purple)',
                      boxShadow: '0 0 0 2px rgba(108,99,255,0.2)',
                    }} />
                  <div style={{ fontSize: 10, color: 'var(--accent-purple)', marginTop: 4 }}>
                    💡 Example: "JEE Prep", "Morning Routine", "Coding"
                  </div>
                </div>
              )}
            </div>

            <div style={{ marginBottom: 20 }}>
              <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-dimmed)', display: 'block', marginBottom: 6, letterSpacing: 0.5 }}>
                DAILY TASK
              </label>
              <input className="input-field" placeholder="e.g., Drink 4L of water"
                value={dailyTask} onChange={e => setDailyTask(e.target.value)} />
            </div>

            <button className="btn-primary" onClick={handleCreate}>
              Create Challenge 🚀
            </button>
          </div>
        </div>
      )}
    </div>
  );
}