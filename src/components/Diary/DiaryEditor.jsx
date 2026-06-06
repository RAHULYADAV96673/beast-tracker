import React, { useState } from 'react';
import { useStore } from '../../store/useStore';
import { v4 as uuidv4 } from 'uuid';

const MOODS = [
  { key: 'happy', emoji: '😊', label: 'Happy' },
  { key: 'amazing', emoji: '🤩', label: 'Amazing' },
  { key: 'okay', emoji: '😐', label: 'Okay' },
  { key: 'sad', emoji: '😢', label: 'Sad' },
  { key: 'angry', emoji: '😡', label: 'Angry' },
];

export default function DiaryEditor() {
  const store = useStore();
  const { diaryEntries, setState, addXP, showXPFloat, showToast, updateStreak, getTodayStr } = store;
  const today = getTodayStr();
  const [viewMode, setViewMode] = useState('write'); // 'write' or 'past'
  const [editingId, setEditingId] = useState(null);

  // Form states
  const [mood, setMood] = useState('');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [gratitude, setGratitude] = useState(['', '', '']);

  // Today's entries (multiple allowed)
  const todayEntries = diaryEntries.filter(e => e.date === today);
  const pastEntries = [...diaryEntries].filter(e => e.date !== today).sort((a, b) =>
    new Date(b.createdAt) - new Date(a.createdAt)
  );

  // Save NEW entry (always new, not update)
  const handleSave = () => {
    if (!content.trim() && !mood) {
      alert('Please write something or select a mood!');
      return;
    }

    if (editingId) {
      // UPDATE existing entry
      setState(prev => ({
        ...prev,
        diaryEntries: prev.diaryEntries.map(e =>
          e.id === editingId
            ? {
              ...e,
              mood,
              title: title.trim(),
              content: content.trim(),
              gratitude: gratitude.filter(g => g.trim()),
              wordCount: content.trim().split(/\s+/).filter(w => w).length,
              updatedAt: new Date().toISOString(),
            }
            : e
        )
      }));
      showToast('📓 Entry updated!');
      setEditingId(null);
    } else {
      // ADD NEW entry
      const newEntry = {
        id: uuidv4(),
        date: today,
        mood,
        title: title.trim(),
        content: content.trim(),
        gratitude: gratitude.filter(g => g.trim()),
        wordCount: content.trim().split(/\s+/).filter(w => w).length,
        xpEarned: 15,
        createdAt: new Date().toISOString(),
      };

      setState(prev => ({
        ...prev,
        diaryEntries: [...prev.diaryEntries, newEntry]
      }));

      // Add XP only for first entry of the day
      if (todayEntries.length === 0) {
        addXP(15, 'diary', 'Daily diary entry');
        updateStreak('diary');
        showXPFloat(15, window.innerWidth / 2, window.innerHeight / 2);
        showToast('📓 Diary saved! +15 XP');
      } else {
        addXP(5, 'diary', 'Additional diary entry');
        showXPFloat(5, window.innerWidth / 2, window.innerHeight / 2);
        showToast('📓 New entry added! +5 XP');
      }
    }

    // Reset form
    setMood('');
    setTitle('');
    setContent('');
    setGratitude(['', '', '']);
  };

  const handleEdit = (entry) => {
    setMood(entry.mood || '');
    setTitle(entry.title || '');
    setContent(entry.content || '');
    setGratitude(entry.gratitude && entry.gratitude.length > 0
      ? [...entry.gratitude, '', '', ''].slice(0, 3)
      : ['', '', '']);
    setEditingId(entry.id);
    setViewMode('write');
  };

  const handleDelete = (entryId) => {
    if (!window.confirm('Delete this diary entry?')) return;
    setState(prev => ({
      ...prev,
      diaryEntries: prev.diaryEntries.filter(e => e.id !== entryId)
    }));
    showToast('🗑️ Entry deleted');
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setMood('');
    setTitle('');
    setContent('');
    setGratitude(['', '', '']);
  };

  const wordCount = content.trim().split(/\s+/).filter(w => w).length;

  return (
    <div>
      {/* View Toggle */}
      <div style={{ display: 'flex', gap: 6, marginBottom: 14 }}>
        <button
          onClick={() => { setViewMode('write'); setEditingId(null); }}
          style={{
            flex: 1, padding: '10px',
            background: viewMode === 'write' ? 'linear-gradient(135deg, #6C63FF, #FF6584)' : 'var(--bg-card)',
            border: viewMode === 'write' ? 'none' : '1px solid var(--border-color)',
            borderRadius: 10,
            color: viewMode === 'write' ? 'white' : 'var(--text-secondary)',
            fontSize: 13, fontWeight: 700, cursor: 'pointer',
          }}>
          ✍️ Write New
        </button>
        <button
          onClick={() => { setViewMode('past'); handleCancelEdit(); }}
          style={{
            flex: 1, padding: '10px',
            background: viewMode === 'past' ? 'linear-gradient(135deg, #6C63FF, #FF6584)' : 'var(--bg-card)',
            border: viewMode === 'past' ? 'none' : '1px solid var(--border-color)',
            borderRadius: 10,
            color: viewMode === 'past' ? 'white' : 'var(--text-secondary)',
            fontSize: 13, fontWeight: 700, cursor: 'pointer',
          }}>
          📖 All Entries ({diaryEntries.length})
        </button>
      </div>

      {/* WRITE MODE */}
      {viewMode === 'write' && (
        <>
          {/* Today's Entries Counter */}
          {todayEntries.length > 0 && !editingId && (
            <div className="glass-card" style={{
              padding: '12px 16px', marginBottom: 14,
              background: 'rgba(0,217,163,0.06)',
              borderLeft: '3px solid var(--accent-green)',
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            }}>
              <div>
                <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--accent-green)' }}>
                  ✅ {todayEntries.length} entr{todayEntries.length > 1 ? 'ies' : 'y'} today
                </div>
                <div style={{ fontSize: 11, color: 'var(--text-dimmed)', marginTop: 2 }}>
                  Keep writing! Each new entry = +5 XP
                </div>
              </div>
              <button onClick={() => setViewMode('past')} style={{
                background: 'rgba(0,217,163,0.15)', border: '1px solid rgba(0,217,163,0.3)',
                color: 'var(--accent-green)', padding: '6px 12px',
                borderRadius: 8, fontSize: 11, fontWeight: 700, cursor: 'pointer',
              }}>
                View →
              </button>
            </div>
          )}

          {/* Edit Mode Banner */}
          {editingId && (
            <div className="glass-card" style={{
              padding: '12px 16px', marginBottom: 14,
              background: 'rgba(255,179,71,0.08)',
              borderLeft: '3px solid var(--accent-amber)',
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            }}>
              <div>
                <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--accent-amber)' }}>
                  ✏️ Editing Entry
                </div>
                <div style={{ fontSize: 11, color: 'var(--text-dimmed)', marginTop: 2 }}>
                  Make changes and save
                </div>
              </div>
              <button onClick={handleCancelEdit} style={{
                background: 'rgba(255,179,71,0.15)', border: '1px solid rgba(255,179,71,0.3)',
                color: 'var(--accent-amber)', padding: '6px 12px',
                borderRadius: 8, fontSize: 11, fontWeight: 700, cursor: 'pointer',
              }}>
                Cancel
              </button>
            </div>
          )}

          {/* Mood Selector */}
          <div className="glass-card" style={{ padding: 20, marginBottom: 14, textAlign: 'center' }}>
            <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 12 }}>
              How are you feeling?
            </div>
            <div className="mood-selector">
              {MOODS.map(m => (
                <button key={m.key} className={`mood-btn ${mood === m.key ? 'active' : ''}`}
                  onClick={() => setMood(m.key)}>
                  {m.emoji}
                </button>
              ))}
            </div>
            {mood && (
              <div style={{ fontSize: 12, color: 'var(--accent-purple)', marginTop: 8, fontWeight: 600 }}>
                Feeling {MOODS.find(m => m.key === mood)?.label}
              </div>
            )}
          </div>

          {/* Title */}
          <input className="input-field" placeholder="Title... (optional)"
            value={title} onChange={e => setTitle(e.target.value)}
            style={{ marginBottom: 12, fontWeight: 600, fontSize: 16 }} />

          {/* Content */}
          <textarea className="textarea-field" placeholder="Dear Diary,&#10;Today I..."
            value={content} onChange={e => setContent(e.target.value)}
            style={{ minHeight: 180, marginBottom: 4, lineHeight: 1.6 }} />
          <div style={{ fontSize: 11, color: 'var(--text-dimmed)', textAlign: 'right', marginBottom: 16 }}>
            {wordCount} words
          </div>

          {/* Gratitude */}
          <div className="glass-card" style={{ padding: 16, marginBottom: 16 }}>
            <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 12 }}>
              🙏 Gratitude (optional)
            </div>
            {gratitude.map((g, i) => (
              <input key={i} className="input-field" placeholder={`I'm grateful for...`}
                value={g} onChange={e => {
                  const newG = [...gratitude]; newG[i] = e.target.value; setGratitude(newG);
                }}
                style={{ marginBottom: 8, fontSize: 13 }} />
            ))}
          </div>

          {/* Save Button */}
          <button className="btn-primary" onClick={handleSave} style={{ marginBottom: 12 }}>
            {editingId
              ? '✓ Update Entry'
              : todayEntries.length > 0
                ? '+ Add New Entry (+5 XP)'
                : 'Save Entry 📓 (+15 XP)'
            }
          </button>

          {/* Info Card */}
          <div className="glass-card" style={{
            padding: 12, marginBottom: 16,
            background: 'rgba(108,99,255,0.05)',
            borderLeft: '3px solid var(--accent-purple)',
          }}>
            <div style={{ fontSize: 11, color: 'var(--text-secondary)', lineHeight: 1.5 }}>
              💡 <strong>Multi-Entry:</strong> Aap din mein kitni bhi entries likh sakte ho!
              <br />
              <span style={{ color: 'var(--accent-gold)' }}>1st entry: +15 XP</span>
              {' • '}
              <span style={{ color: 'var(--accent-cyan)' }}>Each next: +5 XP</span>
            </div>
          </div>
        </>
      )}

      {/* PAST/ALL ENTRIES MODE */}
      {viewMode === 'past' && (
        <div>
          {diaryEntries.length === 0 ? (
            <div className="empty-state">
              <span className="empty-state-emoji">📓</span>
              <div className="empty-state-title">No Entries Yet</div>
              <div className="empty-state-text">Start writing your first diary entry!</div>
              <button className="btn-primary" style={{ maxWidth: 200, margin: '0 auto' }}
                onClick={() => setViewMode('write')}>
                Write First Entry ✍️
              </button>
            </div>
          ) : (
            <>
              {/* Today's Entries Section */}
              {todayEntries.length > 0 && (
                <div style={{ marginBottom: 20 }}>
                  <div style={{
                    fontSize: 12, fontWeight: 800, color: 'var(--accent-green)',
                    marginBottom: 10, letterSpacing: 1, textTransform: 'uppercase',
                  }}>
                    📅 Today ({todayEntries.length})
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {todayEntries.slice().reverse().map(e => {
                      const moodEmoji = MOODS.find(m => m.key === e.mood)?.emoji || '😐';
                      return (
                        <div key={e.id} className="glass-card" style={{
                          padding: 16,
                          borderLeft: '3px solid var(--accent-green)',
                          background: 'rgba(0,217,163,0.04)',
                        }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                            <div>
                              <span style={{ fontWeight: 700, fontSize: 13 }}>
                                {new Date(e.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </span>
                              {e.title && (
                                <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-primary)', marginTop: 2 }}>
                                  {e.title}
                                </div>
                              )}
                            </div>
                            <span style={{ fontSize: 24 }}>{moodEmoji}</span>
                          </div>
                          <div style={{
                            fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.5,
                            marginBottom: 10,
                            whiteSpace: 'pre-wrap',
                          }}>
                            {e.content}
                          </div>
                          {e.gratitude && e.gratitude.length > 0 && (
                            <div style={{
                              fontSize: 11, color: 'var(--text-dimmed)',
                              padding: '6px 10px', background: 'rgba(255,255,255,0.03)',
                              borderRadius: 6, marginBottom: 8,
                            }}>
                              🙏 {e.gratitude.join(' • ')}
                            </div>
                          )}
                          <div style={{
                            display: 'flex', justifyContent: 'space-between',
                            alignItems: 'center', paddingTop: 8,
                            borderTop: '1px solid var(--border-color)',
                          }}>
                            <span style={{ fontSize: 10, color: 'var(--text-dimmed)' }}>
                              {e.wordCount} words • ⚡ +{e.xpEarned} XP
                            </span>
                            <div style={{ display: 'flex', gap: 6 }}>
                              <button onClick={() => handleEdit(e)} style={{
                                background: 'rgba(108,99,255,0.15)', border: 'none',
                                color: 'var(--accent-purple)', cursor: 'pointer',
                                padding: '4px 10px', borderRadius: 6,
                                fontSize: 11, fontWeight: 700,
                              }}>
                                ✏️ Edit
                              </button>
                              <button onClick={() => handleDelete(e.id)} style={{
                                background: 'rgba(255,71,87,0.1)', border: 'none',
                                color: 'var(--accent-red)', cursor: 'pointer',
                                padding: '4px 10px', borderRadius: 6,
                                fontSize: 11, fontWeight: 700,
                              }}>
                                🗑️
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Past Entries Section */}
              {pastEntries.length > 0 && (
                <div>
                  <div style={{
                    fontSize: 12, fontWeight: 800, color: 'var(--text-dimmed)',
                    marginBottom: 10, letterSpacing: 1, textTransform: 'uppercase',
                  }}>
                    📖 Past Entries ({pastEntries.length})
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {pastEntries.map(e => {
                      const moodEmoji = MOODS.find(m => m.key === e.mood)?.emoji || '😐';
                      return (
                        <div key={e.id} className="glass-card" style={{
                          padding: 16,
                          borderLeft: `3px solid ${e.mood === 'happy' || e.mood === 'amazing' ? 'var(--accent-green)' : e.mood === 'sad' || e.mood === 'angry' ? 'var(--accent-red)' : 'var(--accent-amber)'}`,
                        }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                            <div>
                              <span style={{ fontWeight: 700, fontSize: 13 }}>
                                {new Date(e.date).toLocaleDateString('en', {
                                  weekday: 'short', month: 'short', day: 'numeric'
                                })}
                                {' • '}
                                <span style={{ color: 'var(--text-dimmed)', fontSize: 11 }}>
                                  {new Date(e.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </span>
                              </span>
                              {e.title && (
                                <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-primary)', marginTop: 2 }}>
                                  {e.title}
                                </div>
                              )}
                            </div>
                            <span style={{ fontSize: 24 }}>{moodEmoji}</span>
                          </div>
                          <div style={{
                            fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.5,
                            display: '-webkit-box', WebkitLineClamp: 3,
                            WebkitBoxOrient: 'vertical', overflow: 'hidden',
                            marginBottom: 10,
                          }}>
                            {e.content}
                          </div>
                          <div style={{
                            display: 'flex', justifyContent: 'space-between',
                            alignItems: 'center', paddingTop: 8,
                            borderTop: '1px solid var(--border-color)',
                          }}>
                            <span style={{ fontSize: 10, color: 'var(--text-dimmed)' }}>
                              {e.wordCount} words • ⚡ +{e.xpEarned} XP
                            </span>
                            <div style={{ display: 'flex', gap: 6 }}>
                              <button onClick={() => handleEdit(e)} style={{
                                background: 'rgba(108,99,255,0.15)', border: 'none',
                                color: 'var(--accent-purple)', cursor: 'pointer',
                                padding: '4px 10px', borderRadius: 6,
                                fontSize: 11, fontWeight: 700,
                              }}>
                                ✏️ Edit
                              </button>
                              <button onClick={() => handleDelete(e.id)} style={{
                                background: 'rgba(255,71,87,0.1)', border: 'none',
                                color: 'var(--accent-red)', cursor: 'pointer',
                                padding: '4px 10px', borderRadius: 6,
                                fontSize: 11, fontWeight: 700,
                              }}>
                                🗑️
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}