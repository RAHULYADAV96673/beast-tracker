import React from 'react';
import { useStore } from '../../store/useStore';
import { BarChart, Bar, XAxis, ResponsiveContainer, LineChart, Line } from 'recharts';

export default function DiaryAnalytics() {
 const { diaryEntries, dailyTasks, streaks } = useStore();

  const moodScores = { amazing: 5, happy: 4, okay: 3, sad: 2, angry: 1 };
  const moodData = diaryEntries.slice(-14).map(e => ({
    date: new Date(e.date).toLocaleDateString('en', { day: 'numeric' }),
    score: moodScores[e.mood] || 3,
  }));

  const totalWords = diaryEntries.reduce((s, e) => s + (e.wordCount || 0), 0);
  const avgWords = diaryEntries.length > 0 ? Math.round(totalWords / diaryEntries.length) : 0;

  const activeTasks = dailyTasks.filter(t => t.isActive);
  const weekTaskData = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(); d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];
    const done = activeTasks.filter(t => t.completedDates?.includes(dateStr)).length;
    weekTaskData.push({
      day: d.toLocaleDateString('en', { weekday: 'short' }),
      done,
    });
  }

  const moodCounts = {};
  diaryEntries.forEach(e => { moodCounts[e.mood] = (moodCounts[e.mood] || 0) + 1; });
  const mostCommonMood = Object.entries(moodCounts).sort((a, b) => b[1] - a[1])[0];

  return (
    <div>
      {/* Streak Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 20 }}>
        <div className="glass-card" style={{ padding: 16, textAlign: 'center' }}>
          <div className="stat-number" style={{ fontSize: 24, color: 'var(--accent-orange)' }}>
            📓 {streaks.diary.current}
          </div>
          <div style={{ fontSize: 11, color: 'var(--text-dimmed)' }}>Diary Streak</div>
          <div style={{ fontSize: 10, color: 'var(--text-dimmed)' }}>Best: {streaks.diary.best}</div>
        </div>
        <div className="glass-card" style={{ padding: 16, textAlign: 'center' }}>
          <div className="stat-number" style={{ fontSize: 24, color: 'var(--accent-cyan)' }}>
            ✅ {streaks.tasks.current}
          </div>
          <div style={{ fontSize: 11, color: 'var(--text-dimmed)' }}>Task Streak</div>
          <div style={{ fontSize: 10, color: 'var(--text-dimmed)' }}>Best: {streaks.tasks.best}</div>
        </div>
        <div className="glass-card" style={{ padding: 16, textAlign: 'center' }}>
          <div className="stat-number" style={{ fontSize: 24 }}>
            📝 {diaryEntries.length}
          </div>
          <div style={{ fontSize: 11, color: 'var(--text-dimmed)' }}>Total Entries</div>
        </div>
        <div className="glass-card" style={{ padding: 16, textAlign: 'center' }}>
          <div className="stat-number" style={{ fontSize: 24, color: 'var(--accent-green)' }}>
            ✍️ {avgWords}
          </div>
          <div style={{ fontSize: 11, color: 'var(--text-dimmed)' }}>Avg Words</div>
        </div>
      </div>

      {/* Mood Trend */}
      {moodData.length > 2 && (
        <div className="glass-card" style={{ padding: 20, marginBottom: 16 }}>
          <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>😊 Mood Trend</h3>
          <ResponsiveContainer width="100%" height={140}>
            <LineChart data={moodData}>
              <XAxis dataKey="date" tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 10 }} axisLine={false} tickLine={false} />
              <Line type="monotone" dataKey="score" stroke="#6C63FF" strokeWidth={2} dot={{ fill: '#6C63FF', r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
          {mostCommonMood && (
            <div style={{ fontSize: 13, color: 'var(--text-dimmed)', marginTop: 8, textAlign: 'center' }}>
              Most common mood: {['😡', '😢', '😐', '😊', '🤩'][moodScores[mostCommonMood[0]] - 1]} ({mostCommonMood[1]} times)
            </div>
          )}
        </div>
      )}

      {/* Task Completion Chart */}
      <div className="glass-card" style={{ padding: 20, marginBottom: 16 }}>
        <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>✅ Tasks This Week</h3>
        <ResponsiveContainer width="100%" height={140}>
          <BarChart data={weekTaskData}>
            <XAxis dataKey="day" tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }} axisLine={false} tickLine={false} />
            <Bar dataKey="done" fill="#00D9A3" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Writing Stats */}
      <div className="glass-card" style={{ padding: 20 }}>
        <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>✍️ Writing Stats</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {[
            { label: 'Total Words Written', value: totalWords.toLocaleString(), icon: '📝' },
            { label: 'Total Entries', value: diaryEntries.length, icon: '📓' },
            { label: 'Average Words/Entry', value: avgWords, icon: '✍️' },
            {
              label: 'Longest Entry',
              value: `${Math.max(0, ...diaryEntries.map(e => e.wordCount || 0))} words`,
              icon: '📖'
            },
          ].map((s, i) => (
            <div key={i} style={{
              display: 'flex', justifyContent: 'space-between',
              padding: '8px 0',
              borderBottom: i < 3 ? '1px solid var(--border-color)' : 'none',
            }}>
              <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                {s.icon} {s.label}
              </span>
              <span className="stat-number" style={{ fontSize: 14 }}>{s.value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}