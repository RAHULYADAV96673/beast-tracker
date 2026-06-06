import React, { useState } from 'react';
import { useStore } from '../../store/useStore';

const AVATARS = ['🦊', '🐺', '🦁', '🐯', '🦅', '🐉', '🦇', '🐋', '🦈', '🔥', '⚡', '💎'];

export default function Onboarding() {
  const { completeOnboarding } = useStore();
  const [step, setStep] = useState(0);
  const [username, setUsername] = useState('');
  const [avatar, setAvatar] = useState('🦊');
  const [challengeName, setChallengeName] = useState('');
  const [challengeDuration, setChallengeDuration] = useState('30');
  const [challengeTask, setChallengeTask] = useState('');
  const [tasks, setTasks] = useState(['']);
  const [goal, setGoal] = useState('');

  const addTaskField = () => {
    if (tasks.length < 5) setTasks([...tasks, '']);
  };

  const updateTask = (index, value) => {
    const newTasks = [...tasks];
    newTasks[index] = value;
    setTasks(newTasks);
  };

  const handleComplete = () => {
    completeOnboarding({
      username: username || 'Warrior',
      avatar,
      goal,
      challenge: challengeName ? {
        name: challengeName,
        duration: challengeDuration,
        dailyTask: challengeTask,
      } : null,
      tasks: tasks.filter(t => t.trim()),
    });
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Step 0: Welcome */}
      {step === 0 && (
        <div style={{
          flex: 1, display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center', padding: 32,
          textAlign: 'center',
        }}>
          <div style={{ fontSize: 80, marginBottom: 24, animation: 'firePulse 2s infinite' }}>🔥</div>
          <h1 style={{
            fontSize: 36, fontWeight: 900, marginBottom: 12,
            background: 'linear-gradient(135deg, #6C63FF, #FF6584)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}>
            Beast Mode
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: 16, marginBottom: 40, lineHeight: 1.6 }}>
            Track everything. Level up daily.<br />Become unstoppable.
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginBottom: 40, width: '100%' }}>
            {[
              { icon: '⚡', text: 'Earn XP for every good habit' },
              { icon: '🔥', text: 'Build streaks that define you' },
              { icon: '🏆', text: 'Level up to become Legendary' },
            ].map((item, i) => (
              <div key={i} className="glass-card" style={{
                padding: '14px 20px', display: 'flex', alignItems: 'center', gap: 12,
              }}>
                <span style={{ fontSize: 24 }}>{item.icon}</span>
                <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-secondary)' }}>{item.text}</span>
              </div>
            ))}
          </div>
          <button className="btn-primary" onClick={() => setStep(1)}>
            Get Started 🚀
          </button>
        </div>
      )}

      {/* Step 1: Profile */}
      {step === 1 && (
        <div className="page-content" style={{ paddingBottom: 32 }}>
          <div style={{ textAlign: 'center', marginBottom: 32, marginTop: 20 }}>
            <h2 style={{ fontSize: 24, fontWeight: 800, marginBottom: 8 }}>Create Your Identity</h2>
            <p style={{ color: 'var(--text-dimmed)', fontSize: 14 }}>Choose your avatar and name</p>
          </div>

          <div style={{ textAlign: 'center', marginBottom: 24 }}>
            <div style={{
              margin: '0 auto 16px', width: 100, height: 100, fontSize: 50,
              background: 'linear-gradient(135deg, #6C63FF, #FF6584)', borderRadius: '50%',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              border: '3px solid rgba(108,99,255,0.5)',
              boxShadow: '0 0 20px rgba(108,99,255,0.3)',
            }}>
              {avatar}
            </div>
            <div style={{
              display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)',
              gap: 10, maxWidth: 320, margin: '0 auto',
            }}>
              {AVATARS.map(a => (
                <button key={a} onClick={() => setAvatar(a)} style={{
                  fontSize: 28, background: avatar === a
                    ? 'rgba(108,99,255,0.25)' : 'var(--bg-card)',
                  border: avatar === a
                    ? '2px solid var(--accent-purple)' : '1px solid var(--border-color)',
                  borderRadius: 12, width: 48, height: 48,
                  cursor: 'pointer', transition: 'all 0.2s',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  {a}
                </button>
              ))}
            </div>
          </div>

          <div style={{ marginBottom: 16 }}>
            <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-dimmed)', marginBottom: 6, display: 'block' }}>
              YOUR NAME
            </label>
            <input
              className="input-field"
              placeholder="Enter your name, warrior..."
              value={username}
              onChange={e => setUsername(e.target.value)}
              maxLength={20}
            />
          </div>

          <div className="glass-card" style={{
            padding: 16, textAlign: 'center', marginBottom: 32,
          }}>
            <span style={{ fontSize: 12, color: 'var(--text-dimmed)', letterSpacing: 1, textTransform: 'uppercase' }}>
              Starting As
            </span>
            <div style={{ fontSize: 20, fontWeight: 800, marginTop: 4 }}>
              🌱 Level 1 - Beginner
            </div>
          </div>

          <button className="btn-primary" onClick={() => setStep(2)}>
            Next →
          </button>

          <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 20 }}>
            {[0, 1, 2].map(i => (
              <div key={i} style={{
                width: 8, height: 8, borderRadius: '50%',
                background: step === i ? 'var(--accent-purple)' : 'rgba(255,255,255,0.15)',
              }} />
            ))}
          </div>
        </div>
      )}

      {/* Step 2: Seed Plan */}
      {step === 2 && (
        <div className="page-content" style={{ paddingBottom: 32 }}>
          <div style={{ textAlign: 'center', marginBottom: 28, marginTop: 20 }}>
            <h2 style={{ fontSize: 24, fontWeight: 800, marginBottom: 8 }}>Plant Your Seed 🌱</h2>
            <p style={{ color: 'var(--text-dimmed)', fontSize: 14 }}>This is your starting point. It grows as you grow.</p>
          </div>

          {/* First Challenge */}
          <div className="glass-card" style={{ padding: 20, marginBottom: 16 }}>
            <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
              🎯 Your First Challenge
            </h3>
            <input
              className="input-field"
              placeholder="e.g., Learn JavaScript"
              value={challengeName}
              onChange={e => setChallengeName(e.target.value)}
              style={{ marginBottom: 12 }}
            />
            <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
              {['30', '50', '100'].map(d => (
                <button key={d} className={`pill ${challengeDuration === d ? 'active' : ''}`}
                  onClick={() => setChallengeDuration(d)}>
                  {d} Days
                </button>
              ))}
            </div>
            <input
              className="input-field"
              placeholder="Daily task: e.g., Study 2 hours"
              value={challengeTask}
              onChange={e => setChallengeTask(e.target.value)}
            />
          </div>

          {/* Daily Tasks */}
          <div className="glass-card" style={{ padding: 20, marginBottom: 16 }}>
            <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
              ✅ Daily Tasks
            </h3>
            {tasks.map((task, i) => (
              <input
                key={i}
                className="input-field"
                placeholder={`Task ${i + 1}: e.g., Read 30 minutes`}
                value={task}
                onChange={e => updateTask(i, e.target.value)}
                style={{ marginBottom: 8 }}
              />
            ))}
            {tasks.length < 5 && (
              <button className="btn-secondary" onClick={addTaskField} style={{ width: '100%', marginTop: 4 }}>
                + Add Task
              </button>
            )}
          </div>

          {/* Goal */}
          <div className="glass-card" style={{ padding: 20, marginBottom: 24 }}>
            <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
              🎯 Your #1 Goal
            </h3>
            <input
              className="input-field"
              placeholder="e.g., Get a job at Google by Dec 2025"
              value={goal}
              onChange={e => setGoal(e.target.value)}
            />
          </div>

          <button className="btn-primary" onClick={handleComplete}>
            Start My Journey 🚀
          </button>

          <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 20 }}>
            {[0, 1, 2].map(i => (
              <div key={i} style={{
                width: 8, height: 8, borderRadius: '50%',
                background: step === i ? 'var(--accent-purple)' : 'rgba(255,255,255,0.15)',
              }} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}