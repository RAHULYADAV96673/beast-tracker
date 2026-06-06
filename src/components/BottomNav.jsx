import React from 'react';

const tabs = [
  { id: 'dashboard', label: 'Home', icon: '🏠' },
  { id: 'study', label: 'Study', icon: '📚' },
  { id: 'diary', label: 'Diary', icon: '📓' },
  { id: 'analytics', label: 'Analytics', icon: '📊' },
  { id: 'profile', label: 'Profile', icon: '👤' },
];

export default function BottomNav({ activeTab, setActiveTab }) {
  return (
    <nav style={{
      position: 'fixed',
      bottom: 0,
      left: '50%',
      transform: 'translateX(-50%)',
      width: '100%',
      maxWidth: 480,
      height: 78,
      background: 'rgba(10, 10, 15, 0.95)',
      backdropFilter: 'blur(30px)',
      borderTop: '1px solid rgba(255,255,255,0.08)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-around',
      padding: '0 8px',
      zIndex: 1000,
    }}>
      {tabs.map(tab => (
        <button
          key={tab.id}
          onClick={() => setActiveTab(tab.id)}
          style={{
            background: 'none',
            border: 'none',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 4,
            cursor: 'pointer',
            padding: '8px 12px',
            borderRadius: 12,
            transition: 'all 0.2s ease',
            position: 'relative',
          }}
        >
          <span style={{
            fontSize: 22,
            filter: activeTab === tab.id ? 'none' : 'grayscale(50%) opacity(0.5)',
            transition: 'all 0.2s ease',
          }}>
            {tab.icon}
          </span>
          <span style={{
            fontSize: 10,
            fontWeight: 700,
            letterSpacing: 0.5,
            color: activeTab === tab.id ? '#6C63FF' : 'rgba(255,255,255,0.35)',
            transition: 'color 0.2s ease',
          }}>
            {tab.label}
          </span>
          {activeTab === tab.id && (
            <span style={{
              position: 'absolute',
              bottom: 2,
              width: 4,
              height: 4,
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #6C63FF, #FF6584)',
              boxShadow: '0 0 8px rgba(108,99,255,0.6)',
            }} />
          )}
        </button>
      ))}
    </nav>
  );
}