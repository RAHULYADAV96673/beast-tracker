import React from 'react';
import { useStore } from '../../store/useStore';
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

export default function StudyAnalytics() {
  const { challenges, backlogs, streaks, xpLog, } = useStore();

  const challengeXP = xpLog.filter(l => l.source === 'challenge').reduce((s, l) => s + l.amount, 0);
  const backlogXP = xpLog.filter(l => l.source === 'backlog').reduce((s, l) => s + l.amount, 0);
  const totalStudyXP = challengeXP + backlogXP;

  const completedChallenges = challenges.filter(c => c.status === 'completed').length;
  const activeChallenges = challenges.filter(c => c.status === 'active').length;
  const completedBacklogs = backlogs.filter(b => b.status === 'completed').length;
  const pendingBacklogs = backlogs.filter(b => b.status === 'pending').length;

  const weekData = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];
    const dayXP = xpLog
      .filter(l => l.timestamp.startsWith(dateStr) && (l.source === 'challenge' || l.source === 'backlog'))
      .reduce((s, l) => s + l.amount, 0);
    weekData.push({
      day: d.toLocaleDateString('en', { weekday: 'short' }),
      xp: dayXP,
    });
  }

  const pieData = [
    { name: 'High', value: backlogs.filter(b => b.priority === 'high').length, color: '#FF4757' },
    { name: 'Medium', value: backlogs.filter(b => b.priority === 'medium').length, color: '#FFB347' },
    { name: 'Low', value: backlogs.filter(b => b.priority === 'low').length, color: '#00D9A3' },
  ].filter(d => d.value > 0);

  return (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 20 }}>
        <div className="glass-card" style={{ padding: 16, textAlign: 'center' }}>
          <div className="stat-number" style={{ fontSize: 24, color: 'var(--accent-orange)' }}>
            🔥 {streaks.challenge.current}
          </div>
          <div style={{ fontSize: 11, color: 'var(--text-dimmed)', marginTop: 4 }}>Challenge Streak</div>
          <div style={{ fontSize: 10, color: 'var(--text-dimmed)' }}>Best: {streaks.challenge.best}</div>
        </div>
        <div className="glass-card" style={{ padding: 16, textAlign: 'center' }}>
          <div className="stat-number" style={{ fontSize: 24, color: 'var(--accent-gold)' }}>
            ⚡ {totalStudyXP}
          </div>
          <div style={{ fontSize: 11, color: 'var(--text-dimmed)', marginTop: 4 }}>Study XP</div>
        </div>
        <div className="glass-card" style={{ padding: 16, textAlign: 'center' }}>
          <div className="stat-number" style={{ fontSize: 24, color: 'var(--accent-green)' }}>
            {completedChallenges}
          </div>
          <div style={{ fontSize: 11, color: 'var(--text-dimmed)', marginTop: 4 }}>Challenges Done</div>
          <div style={{ fontSize: 10, color: 'var(--text-dimmed)' }}>{activeChallenges} active</div>
        </div>
        <div className="glass-card" style={{ padding: 16, textAlign: 'center' }}>
          <div className="stat-number" style={{ fontSize: 24, color: 'var(--accent-cyan)' }}>
            {completedBacklogs}
          </div>
          <div style={{ fontSize: 11, color: 'var(--text-dimmed)', marginTop: 4 }}>Backlogs Done</div>
          <div style={{ fontSize: 10, color: 'var(--text-dimmed)' }}>{pendingBacklogs} pending</div>
        </div>
      </div>

      <div className="glass-card" style={{ padding: 20, marginBottom: 16 }}>
        <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>📈 Weekly Study XP</h3>
        <ResponsiveContainer width="100%" height={180}>
          <BarChart data={weekData}>
            <XAxis dataKey="day" tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis hide />
            <Bar dataKey="xp" fill="url(#barGradient)" radius={[6, 6, 0, 0]} />
            <defs>
              <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#6C63FF" />
                <stop offset="100%" stopColor="#FF6584" />
              </linearGradient>
            </defs>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {pieData.length > 0 && (
        <div className="glass-card" style={{ padding: 20, marginBottom: 16 }}>
          <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>📊 Backlog Priority</h3>
          <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
            <ResponsiveContainer width={120} height={120}>
              <PieChart>
                <Pie data={pieData} dataKey="value" cx="50%" cy="50%"
                  innerRadius={30} outerRadius={50} paddingAngle={5}>
                  {pieData.map((d, i) => <Cell key={i} fill={d.color} />)}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {pieData.map(d => (
                <div key={d.name} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div style={{ width: 10, height: 10, borderRadius: 2, background: d.color }} />
                  <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                    {d.name}: {d.value}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="glass-card" style={{ padding: 20 }}>
        <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>💡 Study Insights</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {[
            `🎯 Active challenges: ${activeChallenges}`,
            `✅ Challenges completed: ${completedChallenges}`,
            `📋 Backlogs pending: ${pendingBacklogs}`,
            `⚡ Total study XP: ${totalStudyXP}`,
            `🔥 Challenge streak: ${streaks.challenge.current} days`,
          ].map((insight, i) => (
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