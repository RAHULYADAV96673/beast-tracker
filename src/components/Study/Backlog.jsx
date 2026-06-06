import React, { useState } from 'react';
import { useStore } from '../../store/useStore';

const BACKLOG_TYPES = [
  { key: 'lecture', label: 'Lectures', icon: '📖', color: '#6C63FF', shortLabel: 'LEC', singular: 'Lecture' },
  { key: 'dpp', label: 'DPP', icon: '📝', color: '#FF6584', shortLabel: 'DPP', singular: 'DPP' },
  { key: 'notes', label: 'Notes', icon: '📒', color: '#00D9A3', shortLabel: 'NOTE', singular: 'Notes' },
  { key: 'revision', label: 'Revision', icon: '🔄', color: '#FFB347', shortLabel: 'REV', singular: 'Revision' },
  { key: 'other', label: 'Other', icon: '📋', color: '#00D9FF', shortLabel: 'OTHER', singular: 'Task' },
];

export default function Backlog() {
  const { backlogs, addBacklog, completeBacklog, deleteBacklog } = useStore();
  const [showCreate, setShowCreate] = useState(false);
  const [showBulkAdd, setShowBulkAdd] = useState(false);
  const [activeType, setActiveType] = useState('all');
  const [viewMode, setViewMode] = useState('pending');

  // Single Add states
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('');
  const [backlogType, setBacklogType] = useState('lecture');
  const [priority, setPriority] = useState('medium');
  const [chapter, setChapter] = useState('');

  // Bulk Add states - AUTO GENERATOR
  const [bulkType, setBulkType] = useState('lecture');
  const [bulkSubject, setBulkSubject] = useState('');
  const [bulkCount, setBulkCount] = useState('');
  const [bulkStartFrom, setBulkStartFrom] = useState('1');
  const [bulkPrefix, setBulkPrefix] = useState('');

  const pending = backlogs.filter(b => b.status === 'pending');
  const completed = backlogs.filter(b => b.status === 'completed');

  const filteredPending = activeType === 'all' ? pending : pending.filter(b => b.category === activeType);
  const filteredCompleted = activeType === 'all' ? completed : completed.filter(b => b.category === activeType);

  const getTypeStats = (type) => {
    const typePending = pending.filter(b => b.category === type);
    const typeCompleted = completed.filter(b => b.category === type);
    const total = typePending.length + typeCompleted.length;
    const pct = total > 0 ? Math.round((typeCompleted.length / total) * 100) : 0;
    return { pending: typePending.length, completed: typeCompleted.length, total, pct };
  };

  const totalItems = pending.length + completed.length;
  const overallPct = totalItems > 0 ? Math.round((completed.length / totalItems) * 100) : 0;
  const totalXP = completed.length * 20;

  const handleCreate = () => {
    if (!title.trim()) {
      alert('Please enter a title!');
      return;
    }
    addBacklog({
      title: title.trim(),
      description: subject.trim() || 'General',
      priority,
      category: backlogType,
      tags: [chapter.trim()].filter(Boolean),
      deadline: null,
    });
    setTitle('');
    setChapter('');
  };

  // AUTO GENERATE BULK
  const handleBulkAdd = () => {
    const count = parseInt(bulkCount);
    const startFrom = parseInt(bulkStartFrom) || 1;

    if (!count || count < 1) {
      alert('Please enter a valid number!');
      return;
    }
    if (count > 200) {
      if (!window.confirm(`Add ${count} items? Yeh thoda zyada hai!`)) return;
    }

    const typeInfo = BACKLOG_TYPES.find(t => t.key === bulkType);
    const prefix = bulkPrefix.trim() || typeInfo.singular;

    for (let i = 0; i < count; i++) {
      const num = startFrom + i;
      const title = `${prefix} ${num}`;

      addBacklog({
        title: title,
        description: bulkSubject.trim() || 'General',
        priority: 'medium',
        category: bulkType,
        tags: [],
        deadline: null,
      });
    }

    setBulkCount('');
    setBulkStartFrom('1');
    setBulkPrefix('');
    setBulkSubject('');
    setShowBulkAdd(false);
  };

  const getTypeInfo = (key) => BACKLOG_TYPES.find(t => t.key === key) || BACKLOG_TYPES[4];

  // Preview generator
  const generatePreview = () => {
    const count = parseInt(bulkCount) || 0;
    const startFrom = parseInt(bulkStartFrom) || 1;
    const typeInfo = BACKLOG_TYPES.find(t => t.key === bulkType);
    const prefix = bulkPrefix.trim() || typeInfo.singular;

    if (count === 0) return [];

    const preview = [];
    const showCount = Math.min(count, 4);
    for (let i = 0; i < showCount; i++) {
      preview.push(`${prefix} ${startFrom + i}`);
    }
    if (count > 4) preview.push(`... and ${count - 4} more`);
    return preview;
  };

  return (
    <div>
      {/* Top Action Buttons */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
        <button onClick={() => setShowCreate(true)} style={{
          flex: 1, padding: '14px', background: 'linear-gradient(135deg, #6C63FF, #FF6584)',
          border: 'none', borderRadius: 12, color: 'white', fontSize: 14, fontWeight: 800,
          cursor: 'pointer', boxShadow: '0 8px 24px rgba(108,99,255,0.4)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
        }}>
          ➕ Add Single
        </button>
        <button onClick={() => setShowBulkAdd(true)} style={{
          flex: 1, padding: '14px', background: 'linear-gradient(135deg, #00D9A3, #00B894)',
          border: 'none', borderRadius: 12, color: 'white', fontSize: 14, fontWeight: 800,
          cursor: 'pointer', boxShadow: '0 8px 24px rgba(0,217,163,0.4)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
        }}>
          ⚡ Bulk Add
        </button>
      </div>

      {/* Overall Progress Card */}
      <div className="glass-card" style={{
        padding: '16px 18px', marginBottom: 14,
        background: 'linear-gradient(135deg, rgba(108,99,255,0.08), rgba(0,217,163,0.04))',
        borderLeft: '3px solid var(--accent-purple)',
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
          <div>
            <span style={{ fontSize: 14, fontWeight: 800 }}>Overall Backlog</span>
            <div style={{ fontSize: 11, color: 'var(--text-dimmed)', marginTop: 2 }}>
              {completed.length}/{totalItems} done • ⚡ {totalXP} XP earned
            </div>
          </div>
          <span className="stat-number" style={{
            fontSize: 24, fontWeight: 900,
            color: overallPct >= 70 ? 'var(--accent-green)' : overallPct >= 30 ? 'var(--accent-amber)' : 'var(--accent-red)',
          }}>
            {overallPct}%
          </span>
        </div>
        <div className="progress-track" style={{ height: 8 }}>
          <div className="progress-fill" style={{
            width: `${overallPct}%`,
            background: overallPct >= 70 ? 'var(--gradient-success)' : overallPct >= 30 ? 'linear-gradient(135deg, #FFB347, #FF8C00)' : 'linear-gradient(135deg, #FF4757, #FF6B6B)',
          }} />
        </div>
      </div>

      {/* Type-wise Stats Grid */}
      <div style={{
        display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)',
        gap: 6, marginBottom: 14,
      }}>
        {BACKLOG_TYPES.slice(0, 4).map(type => {
          const stats = getTypeStats(type.key);
          return (
            <div key={type.key} onClick={() => setActiveType(activeType === type.key ? 'all' : type.key)}
              className="glass-card" style={{
                padding: '10px 6px', textAlign: 'center', cursor: 'pointer',
                borderTop: `2px solid ${type.color}`,
                background: activeType === type.key ? `${type.color}15` : 'var(--bg-card)',
                border: activeType === type.key ? `1px solid ${type.color}50` : '1px solid var(--border-color)',
                borderTopWidth: 2,
                borderTopColor: type.color,
                transition: 'all 0.2s',
              }}>
              <div style={{ fontSize: 18, marginBottom: 2 }}>{type.icon}</div>
              <div className="stat-number" style={{ fontSize: 14, color: type.color, fontWeight: 800 }}>
                {stats.pending}
              </div>
              <div style={{ fontSize: 8, color: 'var(--text-dimmed)', fontWeight: 700, letterSpacing: 0.5, textTransform: 'uppercase' }}>
                {type.shortLabel}
              </div>
              <div className="progress-track" style={{ height: 3, marginTop: 4 }}>
                <div className="progress-fill" style={{
                  width: `${stats.pct}%`,
                  background: type.color,
                }} />
              </div>
              <div style={{ fontSize: 8, color: 'var(--text-dimmed)', marginTop: 2 }}>
                {stats.pct}%
              </div>
            </div>
          );
        })}
      </div>

      {/* Filter Tabs */}
      <div style={{
        display: 'flex', gap: 4, marginBottom: 14, overflowX: 'auto',
        scrollbarWidth: 'none', paddingBottom: 4,
      }}>
        <button onClick={() => setActiveType('all')} className={`pill ${activeType === 'all' ? 'active' : ''}`}>
          🔥 All ({pending.length})
        </button>
        {BACKLOG_TYPES.map(type => {
          const count = pending.filter(b => b.category === type.key).length;
          if (count === 0 && completed.filter(b => b.category === type.key).length === 0) return null;
          return (
            <button key={type.key} onClick={() => setActiveType(type.key)}
              className={`pill ${activeType === type.key ? 'active' : ''}`}>
              {type.icon} {type.label} ({count})
            </button>
          );
        })}
      </div>

      {/* View Toggle */}
      <div style={{ display: 'flex', gap: 6, marginBottom: 14 }}>
        <button className={`pill ${viewMode === 'pending' ? 'active' : ''}`}
          onClick={() => setViewMode('pending')} style={{ flex: 1, textAlign: 'center' }}>
          ⏳ Pending ({filteredPending.length})
        </button>
        <button className={`pill ${viewMode === 'completed' ? 'active' : ''}`}
          onClick={() => setViewMode('completed')} style={{ flex: 1, textAlign: 'center' }}>
          ✅ Done ({filteredCompleted.length})
        </button>
      </div>

      {/* PENDING VIEW */}
      {viewMode === 'pending' && (
        <>
          {filteredPending.length === 0 ? (
            <div className="empty-state">
              <span className="empty-state-emoji">📋</span>
              <div className="empty-state-title">
                {activeType === 'all' ? 'No Pending Items' : `No ${getTypeInfo(activeType).label} pending`}
              </div>
              <div className="empty-state-text">
                {totalItems === 0 ? 'Click "Bulk Add" to add many items at once!' : 'All done! 🎉'}
              </div>
            </div>
          ) : (
            <div className="glass-card" style={{
              padding: 0, overflow: 'hidden',
              borderLeft: '2px solid var(--accent-purple)',
            }}>
              <div style={{ overflowX: 'auto', overflowY: 'auto', maxHeight: '55vh' }}>
                <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: 0 }}>
                  <thead>
                    <tr style={{
                      background: 'rgba(108,99,255,0.08)',
                      position: 'sticky', top: 0, zIndex: 10,
                    }}>
                      <th style={{ padding: '10px 12px', fontSize: 10, fontWeight: 800, color: 'var(--accent-purple)', letterSpacing: 0.5, borderBottom: '2px solid var(--accent-purple)', textAlign: 'left', minWidth: 30 }}>#</th>
                      <th style={{ padding: '10px 12px', fontSize: 10, fontWeight: 800, color: 'var(--accent-purple)', letterSpacing: 0.5, borderBottom: '2px solid var(--accent-purple)', textAlign: 'left' }}>TYPE</th>
                      <th style={{ padding: '10px 12px', fontSize: 10, fontWeight: 800, color: 'var(--accent-purple)', letterSpacing: 0.5, borderBottom: '2px solid var(--accent-purple)', textAlign: 'left', minWidth: 120 }}>TASK</th>
                      <th style={{ padding: '10px 12px', fontSize: 10, fontWeight: 800, color: 'var(--accent-purple)', letterSpacing: 0.5, borderBottom: '2px solid var(--accent-purple)', textAlign: 'left', minWidth: 70 }}>SUBJECT</th>
                      <th style={{ padding: '10px 12px', fontSize: 10, fontWeight: 800, color: 'var(--accent-green)', letterSpacing: 0.5, borderBottom: '2px solid var(--accent-green)', textAlign: 'center', minWidth: 50, background: 'rgba(0,217,163,0.05)' }}>DONE</th>
                      <th style={{ padding: '10px 8px', fontSize: 10, fontWeight: 800, color: 'var(--text-dimmed)', borderBottom: '2px solid var(--border-color)', textAlign: 'center', minWidth: 30 }}>✕</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredPending.map((b, index) => {
                      const typeInfo = getTypeInfo(b.category);
                      return (
                        <tr key={b.id} style={{
                          background: index % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.02)',
                        }}>
                          <td style={{ padding: '10px 12px', fontSize: 12, fontWeight: 700, color: 'var(--text-dimmed)', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                            {index + 1}
                          </td>
                          <td style={{ padding: '10px 12px', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                            <span style={{
                              fontSize: 9, fontWeight: 800, padding: '3px 8px',
                              borderRadius: 6, letterSpacing: 0.5,
                              background: `${typeInfo.color}20`,
                              color: typeInfo.color,
                              border: `1px solid ${typeInfo.color}40`,
                              whiteSpace: 'nowrap',
                            }}>
                              {typeInfo.icon} {typeInfo.shortLabel}
                            </span>
                          </td>
                          <td style={{
                            padding: '10px 12px', fontSize: 13, fontWeight: 600,
                            color: 'var(--text-primary)',
                            borderBottom: '1px solid rgba(255,255,255,0.04)',
                            maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                          }}>
                            {b.title}
                          </td>
                          <td style={{
                            padding: '10px 12px', fontSize: 11,
                            color: 'var(--text-dimmed)', fontWeight: 600,
                            borderBottom: '1px solid rgba(255,255,255,0.04)',
                          }}>
                            {b.description}
                          </td>
                          <td style={{
                            padding: '8px 12px', textAlign: 'center',
                            borderBottom: '1px solid rgba(255,255,255,0.04)',
                          }}>
                            <button onClick={() => completeBacklog(b.id)} style={{
                              width: 32, height: 32, borderRadius: 6,
                              background: 'rgba(0,217,163,0.1)',
                              border: '1px dashed rgba(0,217,163,0.4)',
                              color: 'var(--accent-green)', cursor: 'pointer',
                              fontSize: 14, fontWeight: 700,
                              display: 'flex', alignItems: 'center', justifyContent: 'center',
                              margin: '0 auto',
                              transition: 'all 0.2s',
                            }}
                            onMouseEnter={e => {
                              e.currentTarget.style.background = 'var(--gradient-success)';
                              e.currentTarget.style.color = 'white';
                              e.currentTarget.style.border = '1px solid var(--accent-green)';
                              e.currentTarget.style.transform = 'scale(1.1)';
                            }}
                            onMouseLeave={e => {
                              e.currentTarget.style.background = 'rgba(0,217,163,0.1)';
                              e.currentTarget.style.color = 'var(--accent-green)';
                              e.currentTarget.style.border = '1px dashed rgba(0,217,163,0.4)';
                              e.currentTarget.style.transform = 'scale(1)';
                            }}
                            title="Click to complete (+20 XP)"
                            >
                              ✓
                            </button>
                          </td>
                          <td style={{ padding: '8px', textAlign: 'center', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                            <button onClick={() => {
                              if (window.confirm('Delete?')) deleteBacklog(b.id);
                            }} style={{
                              background: 'none', border: 'none',
                              color: 'var(--text-dimmed)', cursor: 'pointer',
                              fontSize: 12, padding: 4, borderRadius: 4,
                            }}>🗑️</button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}

      {/* COMPLETED VIEW */}
      {viewMode === 'completed' && (
        <>
          {filteredCompleted.length === 0 ? (
            <div className="empty-state">
              <span className="empty-state-emoji">🏆</span>
              <div className="empty-state-title">No Completed Items</div>
              <div className="empty-state-text">Complete items to see them here!</div>
            </div>
          ) : (
            <div className="glass-card" style={{
              padding: 0, overflow: 'hidden',
              borderLeft: '2px solid var(--accent-green)',
            }}>
              <div style={{ overflowY: 'auto', maxHeight: '55vh' }}>
                <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: 0 }}>
                  <thead>
                    <tr style={{
                      background: 'rgba(0,217,163,0.08)',
                      position: 'sticky', top: 0, zIndex: 10,
                    }}>
                      <th style={{ padding: '10px 12px', fontSize: 10, fontWeight: 800, color: 'var(--accent-green)', borderBottom: '2px solid var(--accent-green)', textAlign: 'left' }}>#</th>
                      <th style={{ padding: '10px 12px', fontSize: 10, fontWeight: 800, color: 'var(--accent-green)', borderBottom: '2px solid var(--accent-green)', textAlign: 'left' }}>TYPE</th>
                      <th style={{ padding: '10px 12px', fontSize: 10, fontWeight: 800, color: 'var(--accent-green)', borderBottom: '2px solid var(--accent-green)', textAlign: 'left' }}>TASK</th>
                      <th style={{ padding: '10px 12px', fontSize: 10, fontWeight: 800, color: 'var(--accent-gold)', borderBottom: '2px solid var(--accent-gold)', textAlign: 'center' }}>XP</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredCompleted.slice().reverse().map((b, index) => {
                      const typeInfo = getTypeInfo(b.category);
                      return (
                        <tr key={b.id} style={{
                          background: index % 2 === 0 ? 'transparent' : 'rgba(0,217,163,0.03)',
                          opacity: 0.7,
                        }}>
                          <td style={{ padding: '8px 12px', fontSize: 12, color: 'var(--text-dimmed)', borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                            {index + 1}
                          </td>
                          <td style={{ padding: '8px 12px', borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                            <span style={{
                              fontSize: 9, fontWeight: 800, padding: '2px 6px',
                              borderRadius: 4, background: `${typeInfo.color}15`,
                              color: typeInfo.color,
                            }}>
                              {typeInfo.icon}
                            </span>
                          </td>
                          <td style={{
                            padding: '8px 12px', fontSize: 12, color: 'var(--text-dimmed)',
                            textDecoration: 'line-through',
                            borderBottom: '1px solid rgba(255,255,255,0.03)',
                          }}>
                            ✅ {b.title}
                          </td>
                          <td style={{
                            padding: '8px 12px', fontSize: 12, textAlign: 'center',
                            color: 'var(--accent-gold)', fontWeight: 700,
                            borderBottom: '1px solid rgba(255,255,255,0.03)',
                          }}>
                            +20
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}

      {/* Type Quick Stats Bottom */}
      <div style={{
        display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)',
        gap: 4, marginTop: 14, marginBottom: 80,
      }}>
        {BACKLOG_TYPES.map(type => {
          const stats = getTypeStats(type.key);
          return (
            <div key={type.key} style={{
              textAlign: 'center', padding: '8px 4px',
              background: 'rgba(255,255,255,0.02)', borderRadius: 8,
            }}>
              <div style={{ fontSize: 14 }}>{type.icon}</div>
              <div style={{ fontSize: 10, color: 'var(--text-dimmed)', marginTop: 2 }}>
                <span style={{ color: 'var(--accent-green)', fontWeight: 700 }}>{stats.completed}</span>
                /{stats.total}
              </div>
            </div>
          );
        })}
      </div>

      {/* SINGLE ADD MODAL */}
      {showCreate && (
        <div className="modal-overlay" onClick={() => setShowCreate(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-handle" />
            <h2 className="modal-title">➕ Add Single Item</h2>

            <div style={{ marginBottom: 14 }}>
              <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-dimmed)', display: 'block', marginBottom: 8, letterSpacing: 0.5 }}>
                TYPE
              </label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 6 }}>
                {BACKLOG_TYPES.map(type => (
                  <button key={type.key} onClick={() => setBacklogType(type.key)} style={{
                    padding: '10px 4px', borderRadius: 10, textAlign: 'center',
                    background: backlogType === type.key ? `${type.color}20` : 'var(--bg-card)',
                    border: backlogType === type.key ? `2px solid ${type.color}` : '1px solid var(--border-color)',
                    cursor: 'pointer', transition: 'all 0.2s',
                  }}>
                    <div style={{ fontSize: 20 }}>{type.icon}</div>
                    <div style={{
                      fontSize: 9, fontWeight: 700, marginTop: 2,
                      color: backlogType === type.key ? type.color : 'var(--text-dimmed)',
                      letterSpacing: 0.3,
                    }}>
                      {type.shortLabel}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div style={{ marginBottom: 14 }}>
              <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-dimmed)', display: 'block', marginBottom: 6, letterSpacing: 0.5 }}>
                TITLE *
              </label>
              <input className="input-field"
                placeholder="e.g., Lecture 1 - Kinematics"
                value={title} onChange={e => setTitle(e.target.value)} autoFocus />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 14 }}>
              <div>
                <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-dimmed)', display: 'block', marginBottom: 6, letterSpacing: 0.5 }}>
                  SUBJECT
                </label>
                <input className="input-field" placeholder="e.g., Physics"
                  value={subject} onChange={e => setSubject(e.target.value)} />
              </div>
              <div>
                <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-dimmed)', display: 'block', marginBottom: 6, letterSpacing: 0.5 }}>
                  CHAPTER
                </label>
                <input className="input-field" placeholder="e.g., Ch 3"
                  value={chapter} onChange={e => setChapter(e.target.value)} />
              </div>
            </div>

            <div style={{ marginBottom: 14 }}>
              <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-dimmed)', display: 'block', marginBottom: 6, letterSpacing: 0.5 }}>
                PRIORITY
              </label>
              <div className="pill-row">
                {[
                  { key: 'high', label: 'High', icon: '🔴' },
                  { key: 'medium', label: 'Medium', icon: '🟡' },
                  { key: 'low', label: 'Low', icon: '🟢' },
                ].map(p => (
                  <button key={p.key} className={`pill ${priority === p.key ? 'active' : ''}`}
                    onClick={() => setPriority(p.key)}>
                    {p.icon} {p.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="glass-card" style={{
              padding: 12, marginBottom: 16, textAlign: 'center',
              background: 'rgba(255,215,0,0.05)',
              borderColor: 'rgba(255,215,0,0.15)',
            }}>
              <span style={{ fontSize: 13, color: 'var(--accent-gold)', fontWeight: 700 }}>
                ⚡ +20 XP on completion
              </span>
            </div>

            <div style={{ display: 'flex', gap: 8 }}>
              <button onClick={handleCreate} className="btn-secondary" style={{ flex: 1 }}>
                Add & Continue ➕
              </button>
              <button onClick={() => { handleCreate(); setShowCreate(false); }} className="btn-primary" style={{ flex: 1 }}>
                Add & Close ✓
              </button>
            </div>
          </div>
        </div>
      )}

      {/* BULK ADD MODAL - AUTO GENERATOR */}
      {showBulkAdd && (
        <div className="modal-overlay" onClick={() => setShowBulkAdd(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-handle" />
            <h2 className="modal-title">⚡ Bulk Auto-Generate</h2>
            <p style={{ fontSize: 13, color: 'var(--text-dimmed)', marginBottom: 16 }}>
              Bas number daalo, sab automatic ban jayega! 🚀
            </p>

            {/* Type Selector */}
            <div style={{ marginBottom: 14 }}>
              <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-dimmed)', display: 'block', marginBottom: 8, letterSpacing: 0.5 }}>
                STEP 1: SELECT TYPE
              </label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 6 }}>
                {BACKLOG_TYPES.map(type => (
                  <button key={type.key} onClick={() => setBulkType(type.key)} style={{
                    padding: '12px 4px', borderRadius: 10, textAlign: 'center',
                    background: bulkType === type.key ? `${type.color}20` : 'var(--bg-card)',
                    border: bulkType === type.key ? `2px solid ${type.color}` : '1px solid var(--border-color)',
                    cursor: 'pointer', transition: 'all 0.2s',
                  }}>
                    <div style={{ fontSize: 22 }}>{type.icon}</div>
                    <div style={{
                      fontSize: 9, fontWeight: 700, marginTop: 4,
                      color: bulkType === type.key ? type.color : 'var(--text-dimmed)',
                      letterSpacing: 0.3,
                    }}>
                      {type.shortLabel}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Subject */}
            <div style={{ marginBottom: 14 }}>
              <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-dimmed)', display: 'block', marginBottom: 6, letterSpacing: 0.5 }}>
                STEP 2: SUBJECT (Optional)
              </label>
              <input className="input-field"
                placeholder="e.g., Physics, Chemistry, Math"
                value={bulkSubject} onChange={e => setBulkSubject(e.target.value)} />
            </div>

            {/* HOW MANY */}
            <div style={{ marginBottom: 14 }}>
              <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-dimmed)', display: 'block', marginBottom: 6, letterSpacing: 0.5 }}>
                STEP 3: HOW MANY {getTypeInfo(bulkType).label.toUpperCase()}?
              </label>
              <input className="input-field" type="number" min="1" max="200"
                placeholder="e.g., 50"
                value={bulkCount} onChange={e => setBulkCount(e.target.value)}
                style={{ fontSize: 18, fontWeight: 700, textAlign: 'center' }} />
            </div>

            {/* Advanced Options */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 14 }}>
              <div>
                <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-dimmed)', display: 'block', marginBottom: 6, letterSpacing: 0.5 }}>
                  START FROM
                </label>
                <input className="input-field" type="number" min="1"
                  placeholder="1"
                  value={bulkStartFrom} onChange={e => setBulkStartFrom(e.target.value)} />
              </div>
              <div>
                <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-dimmed)', display: 'block', marginBottom: 6, letterSpacing: 0.5 }}>
                  CUSTOM PREFIX
                </label>
                <input className="input-field"
                  placeholder={getTypeInfo(bulkType).singular}
                  value={bulkPrefix} onChange={e => setBulkPrefix(e.target.value)} />
              </div>
            </div>

            {/* Preview */}
            {bulkCount && parseInt(bulkCount) > 0 && (
              <div className="glass-card" style={{
                padding: 14, marginBottom: 16,
                background: 'rgba(0,217,163,0.05)',
                borderColor: 'rgba(0,217,163,0.2)',
              }}>
                <div style={{ fontSize: 11, color: 'var(--text-dimmed)', marginBottom: 8, fontWeight: 700, letterSpacing: 0.5 }}>
                  👀 PREVIEW (First 4)
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  {generatePreview().map((item, i) => (
                    <div key={i} style={{
                      fontSize: 13, color: 'var(--text-secondary)',
                      padding: '6px 10px',
                      background: 'rgba(255,255,255,0.03)',
                      borderRadius: 6,
                      fontWeight: 600,
                    }}>
                      {item.startsWith('...') ? (
                        <span style={{ color: 'var(--accent-green)', fontStyle: 'italic' }}>{item}</span>
                      ) : (
                        <>
                          <span style={{ color: 'var(--accent-purple)' }}>📝</span> {item}
                          {bulkSubject && <span style={{ color: 'var(--text-dimmed)', fontSize: 11, marginLeft: 8 }}>({bulkSubject})</span>}
                        </>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* XP Preview */}
            {bulkCount && parseInt(bulkCount) > 0 && (
              <div className="glass-card" style={{
                padding: 14, marginBottom: 16, textAlign: 'center',
                background: 'rgba(255,215,0,0.05)',
                borderColor: 'rgba(255,215,0,0.2)',
              }}>
                <div style={{ fontSize: 12, color: 'var(--text-dimmed)', marginBottom: 4 }}>
                  TOTAL XP YOU CAN EARN
                </div>
                <div style={{ fontSize: 24, color: 'var(--accent-gold)', fontWeight: 800 }}>
                  ⚡ {parseInt(bulkCount) * 20} XP
                </div>
                <div style={{ fontSize: 10, color: 'var(--text-dimmed)', marginTop: 4 }}>
                  ({parseInt(bulkCount)} items × 20 XP each)
                </div>
              </div>
            )}

            <button className="btn-primary" onClick={handleBulkAdd} disabled={!bulkCount}>
              🚀 Generate {bulkCount || '0'} {getTypeInfo(bulkType).label}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}