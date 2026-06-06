import React, { useEffect, useState } from 'react';

const CONFETTI_COLORS = ['#6C63FF', '#FF6584', '#00D9A3', '#FFD700', '#00D9FF', '#FF6B35'];

export default function LevelUpModal({ data, onClose }) {
  const [confetti, setConfetti] = useState([]);

  useEffect(() => {
    const pieces = Array.from({ length: 50 }, (_, i) => ({
      id: i,
      x: Math.random() * window.innerWidth,
      color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
      delay: Math.random() * 0.5,
      size: Math.random() * 8 + 4,
      rotation: Math.random() * 360,
    }));
    setConfetti(pieces);
  }, []);

  return (
    <div className="levelup-overlay" onClick={onClose}>
      {confetti.map(c => (
        <div key={c.id} className="confetti-piece" style={{
          left: c.x,
          top: -10,
          width: c.size,
          height: c.size,
          background: c.color,
          animationDelay: `${c.delay}s`,
          transform: `rotate(${c.rotation}deg)`,
        }} />
      ))}

      <div className="levelup-modal gradient-card" onClick={e => e.stopPropagation()}>
        <div style={{ fontSize: 64, marginBottom: 16, animation: 'firePulse 1s infinite' }}>
          🎉
        </div>
        <div style={{
          fontSize: 14, letterSpacing: 3, color: 'var(--accent-gold)',
          textTransform: 'uppercase', fontWeight: 800, marginBottom: 8,
        }}>
          LEVEL UP!
        </div>
        <div style={{
          fontSize: 72, fontWeight: 900,
          background: 'linear-gradient(135deg, #00D9FF, #6C63FF)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          lineHeight: 1,
          marginBottom: 12,
        }}>
          {data.level}
        </div>
        <div style={{ marginBottom: 24 }}>
          <span className="badge-pill badge-purple" style={{ fontSize: 14, padding: '8px 20px' }}>
            {data.title.emoji} {data.title.title}
          </span>
        </div>
        <p style={{ fontSize: 14, color: 'var(--text-secondary)', marginBottom: 24, lineHeight: 1.5 }}>
          You've reached Level {data.level}!<br />
          Keep pushing, {data.title.title}! 🔥
        </p>
        <button className="btn-primary" onClick={onClose} style={{ maxWidth: 200 }}>
          Keep Going! 🚀
        </button>
      </div>
    </div>
  );
}