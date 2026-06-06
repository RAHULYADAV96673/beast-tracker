import React from 'react';
import { useStore } from '../../store/useStore';
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

export default function AnalyticsDashboard() {
  const {
    totalXP, currentLevel, streaks, xpLog, challenges, backlogs,
    diaryEntries,startDate, earnedBadges,
    getTitle, getXPProgress, getTodayStr
  } = useStore();

  const title = getTitle();
  const xpProgress = getXPProgress();
  const today = getTodayStr();

  const daysActive = Math.max(1,
    Math.ceil((new Date() - new Date(startDate)) / (1000 * 60 * 60 * 24)) + 1
  );

  const challengeXP = xpLog.filter(l => l.source === 'challenge').reduce((s, l) => s + l.amount, 0);
  const backlogXP = xpLog.filter(l => l.source === 'backlog').reduce((s, l) => s + l.amount, 0);
  const diaryXP = xpLog.filter(l => l.source === 'diary').reduce((s, l) => s + l.amount, 0);
  const taskXP = xpLog.filter(l => l.source === 'task').reduce((s, l) => s + l.amount, 0);
  const bonusXP = xpLog.filter(l => l.source === 'bonus').reduce((s, l) => s + l.amount, 0);

  const xpBreakdown = [
    { name: 'Challenge', value: challengeXP, color: '#6C63FF' },
    { name: 'Backlog', value: backlogXP, color: '#FF6584' },
    { name: 'Diary', value: diaryXP, color: '#00D9A3' },
    { name: 'Tasks', value: taskXP, color: '#00D9FF' },
    { name: 'Bonus', value: bonusXP, color: '#FFD700' },
  ].filter(d => d.value > 0);

  const weekData = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];
    const dayXP = xpLog.filter(l => l.timestamp.startsWith(dateStr)).reduce((s, l) => s + l.amount, 0);
    weekData.push({
      day: d.toLocaleDateString('en', { weekday: 'short' }),
      xp: dayXP,
      isToday: dateStr === today,
    });
  }

  const heatmapData = [];
  for (let i = 83; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];
    const dayXP = xpLog.filter(l => l.timestamp.startsWith(dateStr)).reduce((s, l) => s + l.amount, 0);
    heatmapData.push({ date: dateStr, xp: dayXP });
  }

  const getHeatColor = (xp) => {
    if (xp === 0) return 'rgba(255,255,255,0.04)';
    if (xp <= 30) return 'rgba(108,99,255,0.25)';
    if (xp <= 80) return 'rgba(108,99,255,0.5)';
    if (xp <= 150) return 'rgba(108,99,255,0.75)';
    if (xp <= 300) return '#6C63FF';
    return '#FFD700';
  };

  const avgDailyXP = daysActive > 0 ? Math.round(totalXP / daysActive) : 0;

  const dayXPMap = {};
  xpLog.forEach(l => {
    const d = l.timestamp.split('T')[0];
    dayXPMap[d] = (dayXPMap[d] || 0) + l.amount;
  });
  const bestDay = Object.entries(dayXPMap).sort((a, b) => b[1] - a[1])[0];

  const dowXP = [0, 0, 0, 0, 0, 0, 0];
  const dowCount = [0, 0, 0, 0, 0, 0, 0];
  xpLog.forEach(l => {
    const dow = new Date(l.timestamp).getDay();
    dowXP[dow] += l.amount;
    dowCount[dow]++;
  });
  const dowNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const bestDOW = dowXP.indexOf(Math.max(...dowXP));

  return (
    <div className="page-content">
      <div style={{ paddingTop: 8, marginBottom: 20 }}>
        <h1 style={{ fontSize: 28, fontWeight: 900, marginBottom: 4 }}>Analytics 📊</h1>
        <p style={{ fontSize: 13, color: 'var(--text-dimmed)' }}>Your complete picture</p>
      </div>

      <div className="gradient-card" style={{
        padding: 24, marginBottom: 16,
        background: 'linear-gradient(135deg, rgba(108,99,255,0.2), rgba(0,217,255,0.08))',
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <span className="badge-pill badge-purple">{title.emoji} {title.title}</span>
          <span className="badge-pill badge-cyan">LVL {currentLevel}</span>
        </div>
        <div className="stat-number" style={{
          fontSize: 32, color: 'var(--accent-gold)', textAlign: 'center', marginBottom: 8,
        }}>
          ⚡ {totalXP.toLocaleString()} XP
        </div>
        <div className="progress-track" style={{ height: 6, marginBottom: 8 }}>
          <div className="progress-fill" style={{
            width: `${xpProgress.percentage}%`, background: 'var(--gradient-xp)',
          }} />
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-around', fontSize: 12, color: 'var(--text-dimmed)' }}>
          <span>📅 Day {daysActive}</span>
          <span>🏆 {earnedBadges.length} Badges</span>
          <span>⚡ {avgDailyXP}/day avg</span>
        </div>
      </div>

      <div className="glass-card" style={{ padding: 20, marginBottom: 16 }}>
        <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>🔥 Streaks</h3>
        {[
          { key: 'overall', label: 'Overall', icon: '🔥', color: 'var(--accent-orange)' },
          { key: 'challenge', label: 'Challenge', icon: '🎯', color: 'var(--accent-purple)' },
          { key: 'diary', label: 'Diary', icon: '📓', color: 'var(--accent-green)' },
          { key: 'tasks', label: 'Tasks', icon: '✅', color: 'var(--accent-cyan)' },
        ].map((s, i) => (
          <div key={s.key} style={{
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            padding: '12px 0',
            borderBottom: i < 3 ? '1px solid var(--border-color)' : 'none',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ fontSize: 18 }}>{s.icon}</span>
              <span style={{ fontSize: 14, fontWeight: 600 }}>{s.label}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <span className="stat-number" style={{ fontSize: 20, color: s.color }}>
                {streaks[s.key].current}
              </span>
              <span style={{ fontSize: 11, color: 'var(--text-dimmed)' }}>
                Best: {streaks[s.key].best}
              </span>
              <div style={{
                width: 8, height: 8, borderRadius: '50%',
                background: streaks[s.key].current > 0 ? 'var(--accent-green)' : 'var(--accent-red)',
              }} />
            </div>
          </div>
        ))}
      </div>

      {xpBreakdown.length > 0 && (
        <div className="glass-card" style={{ padding: 20, marginBottom: 16 }}>
          <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>⚡ XP Breakdown</h3>
          <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
            <ResponsiveContainer width={130} height={130}>
              <PieChart>
                <Pie data={xpBreakdown} dataKey="value" cx="50%" cy="50%"
                  innerRadius={35} outerRadius={55} paddingAngle={3}>
                  {xpBreakdown.map((d, i) => <Cell key={i} fill={d.color} />)}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, flex: 1 }}>
              {xpBreakdown.map(d => (
                <div key={d.name} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <div style={{ width: 8, height: 8, borderRadius: 2, background: d.color }} />
                    <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{d.name}</span>
                  </div>
                  <span className="stat-number" style={{ fontSize: 12, color: d.color }}>
                    {d.value} XP
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="glass-card" style={{ padding: 20, marginBottom: 16 }}>
        <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>📈 This Week</h3>
        <ResponsiveContainer width="100%" height={160}>
          <BarChart data={weekData}>
            <XAxis dataKey="day" tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis hide />
            <Bar dataKey="xp" radius={[6, 6, 0, 0]}>
              {weekData.map((d, i) => (
                <Cell key={i} fill={d.isToday ? '#FFD700' : '#6C63FF'} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="glass-card" style={{ padding: 20, marginBottom: 16 }}>
        <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>🟩 Activity Heatmap</h3>
        <div className="heatmap-grid">
          {heatmapData.map((d, i) => (
            <div key={i} className="heatmap-cell" title={`${d.date}: ${d.xp} XP`}
              style={{ background: getHeatColor(d.xp) }} />
          ))}
        </div>
        <div style={{
          display: 'flex', justifyContent: 'space-between',
          marginTop: 8, fontSize: 10, color: 'var(--text-dimmed)',
        }}>
          <span>Less</span>
          <div style={{ display: 'flex', gap: 3 }}>
            {[0, 30, 80, 150, 300].map(xp => (
              <div key={xp} style={{
                width: 10, height: 10, borderRadius: 2,
                background: getHeatColor(xp + 1),
              }} />
            ))}
          </div>
          <span>More</span>
        </div>
      </div>

      <div className="glass-card" style={{ padding: 20, marginBottom: 16 }}>
        <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>🏆 Summary</h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          {[
            { label: 'Challenges Done', value: challenges.filter(c => c.status === 'completed').length, icon: '🎯' },
            { label: 'Backlogs Cleared', value: backlogs.filter(b => b.status === 'completed').length, icon: '📋' },
            { label: 'Diary Entries', value: diaryEntries.length, icon: '📓' },
            { label: 'Tasks Done', value: xpLog.filter(l => l.source === 'task').length, icon: '✅' },
            { label: 'Best Streak', value: Math.max(streaks.overall.best, streaks.challenge.best, streaks.diary.best, streaks.tasks.best) + 'd', icon: '🔥' },
            { label: 'Badges', value: earnedBadges.length, icon: '🏆' },
          ].map((s, i) => (
            <div key={i} style={{
              display: 'flex', alignItems: 'center', gap: 10, padding: '8px 0',
            }}>
              <span style={{ fontSize: 20 }}>{s.icon}</span>
              <div>
                <div className="stat-number" style={{ fontSize: 18 }}>{s.value}</div>
                <div style={{ fontSize: 11, color: 'var(--text-dimmed)' }}>{s.label}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="glass-card" style={{ padding: 20, marginBottom: 16 }}>
        <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>💡 Insights</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {[
            `📊 Best day: ${dowNames[bestDOW]} (avg ${dowCount[bestDOW] > 0 ? Math.round(dowXP[bestDOW] / dowCount[bestDOW]) : 0} XP)`,
            `⚡ Average daily XP: ${avgDailyXP}`,
            bestDay ? `🏆 Best single day: ${bestDay[1]} XP on ${new Date(bestDay[0]).toLocaleDateString()}` : null,
            `📅 Active for ${daysActive} days`,
            `🎯 ${challenges.filter(c => c.status === 'active').length} active challenges`,
          ].filter(Boolean).map((insight, i) => (
            <div key={i} style={{
              padding: '10px 14px', background: 'rgba(108,99,255,0.06)',
              borderRadius: 10, borderLeft: '3px solid var(--accent-purple)',
              fontSize: 13, color: 'var(--text-secondary)',
            }}>
              {insight}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}