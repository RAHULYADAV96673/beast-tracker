import React, { useState } from 'react';
import { useStore } from '../../store/useStore';

export default function DailyTasks() {
  const { dailyTasks, addTask, completeTask, deleteTask, getTodayStr } = useStore();
  const [showCreate, setShowCreate] = useState(false);
  const [taskName, setTaskName] = useState('');
  const [priority, setPriority] = useState('medium');
  const [category, setCategory] = useState('');

  const today = getTodayStr();
  const active = dailyTasks.filter(t => t.isActive);
  const completed = active.filter(t => t.completedDates?.includes(today));
  const pending = active.filter(t => !t.completedDates?.includes(today));
  const progress = active.length > 0 ? (completed.length / active.length) * 100 : 0;

  const handleCreate = () => {
    if (!taskName.trim()) return;
    addTask({
      name: taskName.trim(),
      priority,
      category: category.trim() || 'General',
      repeatType: 'daily',
    });
    setTaskName(''); setPriority('medium'); setCategory('');
    setShowCreate(false);
  };

  const groupedPending = {
    high: pending.filter(t => t.priority === 'high'),
    medium: pending.filter(t => t.priority === 'medium'),
    low: pending.filter(t => t.priority === 'low'),
  };

  return (
    <div>
      {/* Progress Ring */}
      <div className="glass-card" style={{
        padding: 24, marginBottom: 16, textAlign: 'center',
      }}>
        <div style={{ position: 'relative', width: 100, height: 100, margin: '0 auto 12px' }}>
          <svg width="100" height="100" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="42" fill="none"
              stroke="rgba(255,255,255,0.08)" strokeWidth="8" />
            <circle cx="50" cy="50" r="42" fill="none"
              stroke="url(#progressGrad)" strokeWidth="8"
              strokeDasharray={`${progress * 2.64} ${264 - progress * 2.64}`}
              strokeDashoffset="66" strokeLinecap="round"
              style={{ transition: 'stroke-dasharray 0.8s ease' }} />
            <defs>
              <linearGradient id="progressGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#00D9A3" />
                <stop offset="100%" stopColor="#00B894" />
              </linearGradient>
            </defs>
          </svg>
          <div style={{
            position: 'absolute', inset: 0,
            display: 'flex', flexDirection: 'column',
            alignItems: 'center', justifyContent: 'center',
          }}>
            <span className="stat-number" style={{ fontSize: 22 }}>
              {completed.length}/{active.length}
            </span>
          </div>
        </div>
        <div style={{ fontSize: 13, color: 'var(--text-dimmed)' }}>
          {Math.round(progress)}% complete • ⚡ {completed.length * 10} XP
        </div>
      </div>

      {/* Pending Tasks by Priority */}
      {['high', 'medium', 'low'].map(p => {
        const tasks = groupedPending[p];
        if (tasks.length === 0) return null;
        return (
          <div key={p} style={{ marginBottom: 16 }}>
            <div style={{
              fontSize: 12, fontWeight: 700, color: 'var(--text-dimmed)',
              marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5,
            }}>
              {p === 'high' ? '🔴' : p === 'medium' ? '🟡' : '🟢'} {p} Priority
            </div>
            {tasks.map(t => (
              <div key={t.id} className={`glass-card priority-${t.priority}`}
                style={{
                  padding: '14px 16px', marginBottom: 6,
                  display: 'flex', alignItems: 'center', gap: 12,
                }}>
                <div className="custom-checkbox"
                  onClick={() => completeTask(t.id)} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>{t.name}</div>
                  {t.category && (
                    <span style={{ fontSize: 11, color: 'var(--text-dimmed)' }}>{t.category}</span>
                  )}
                </div>
                <span style={{ fontSize: 11, color: 'var(--accent-gold)' }}>+10</span>
                <button onClick={() => {
                  if (window.confirm('Delete?')) deleteTask(t.id);
                }} style={{
                  background: 'none', border: 'none',
                  color: 'var(--text-dimmed)', cursor: 'pointer', fontSize: 12,
                }}>✕</button>
              </div>
            ))}
          </div>
        );
      })}

      {/* All Done Message */}
      {pending.length === 0 && active.length > 0 && (
        <div style={{ textAlign: 'center', padding: 24 }}>
          <div style={{ fontSize: 48, marginBottom: 8 }}>🎉</div>
          <div style={{ fontWeight: 700, fontSize: 16 }}>All tasks complete!</div>
          <div style={{ color: 'var(--text-dimmed)', fontSize: 13 }}>You're unstoppable today!</div>
        </div>
      )}

      {/* Empty State */}
      {active.length === 0 && (
        <div className="empty-state">
          <span className="empty-state-emoji">✅</span>
          <div className="empty-state-title">No Tasks Yet</div>
          <div className="empty-state-text">Add your daily tasks and earn XP!</div>
        </div>
      )}

      {/* Completed Tasks */}
      {completed.length > 0 && (
        <div style={{ marginTop: 16 }}>
          <div style={{
            fontSize: 12, fontWeight: 700, color: 'var(--text-dimmed)',
            marginBottom: 8, textTransform: 'uppercase',
          }}>
            ✅ Completed ({completed.length})
          </div>
          {completed.map(t => (
            <div key={t.id} className="glass-card" style={{
              padding: '12px 16px', marginBottom: 4,
              display: 'flex', alignItems: 'center', gap: 12, opacity: 0.5,
            }}>
              <div className="custom-checkbox checked" />
              <span style={{ textDecoration: 'line-through', fontSize: 14, color: 'var(--text-dimmed)' }}>
                {t.name}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Quick Add Bar */}
      <div style={{
        position: 'fixed', bottom: 86, left: '50%', transform: 'translateX(-50%)',
        width: 'calc(100% - 32px)', maxWidth: 448, zIndex: 100,
        display: 'flex', gap: 8,
      }}>
        <input className="input-field" placeholder="Quick add task..."
          value={taskName} onChange={e => setTaskName(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter') handleCreate(); }}
          style={{ flex: 1, boxShadow: '0 -8px 24px rgba(0,0,0,0.5)' }} />
        <button onClick={() => taskName.trim() ? handleCreate() : setShowCreate(true)}
          style={{
            width: 48, height: 48, borderRadius: 12,
            background: 'linear-gradient(135deg, #6C63FF, #FF6584)', border: 'none',
            color: 'white', fontSize: 20, cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 4px 12px rgba(108,99,255,0.4)',
          }}>+</button>
      </div>

      {/* Create Modal */}
      {showCreate && (
        <div className="modal-overlay" onClick={() => setShowCreate(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-handle" />
            <h2 className="modal-title">✅ Add Task</h2>
            <div style={{ marginBottom: 14 }}>
              <input className="input-field" placeholder="Task name..."
                value={taskName} onChange={e => setTaskName(e.target.value)} />
            </div>
            <div style={{ marginBottom: 14 }}>
              <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-dimmed)', display: 'block', marginBottom: 6 }}>PRIORITY</label>
              <div className="pill-row">
                {['high', 'medium', 'low'].map(p => (
                  <button key={p} className={`pill ${priority === p ? 'active' : ''}`}
                    onClick={() => setPriority(p)}>
                    {p === 'high' ? '🔴' : p === 'medium' ? '🟡' : '🟢'} {p}
                  </button>
                ))}
              </div>
            </div>
            <div style={{ marginBottom: 20 }}>
              <input className="input-field" placeholder="Category (optional)"
                value={category} onChange={e => setCategory(e.target.value)} />
            </div>
            <button className="btn-primary" onClick={handleCreate}>Add Task (+10 XP)</button>
          </div>
        </div>
      )}
    </div>
  );
}