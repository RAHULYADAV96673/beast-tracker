import { createContext, useContext, useState, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';

const AppContext = createContext();

const TITLES = [
  { minLevel: 1, title: "Beginner", emoji: "🌱" },
  { minLevel: 3, title: "Learner", emoji: "🌱" },
  { minLevel: 5, title: "Dedicated", emoji: "🌿" },
  { minLevel: 6, title: "Beast", emoji: "🔥" },
  { minLevel: 10, title: "Iron Will", emoji: "🔥" },
  { minLevel: 11, title: "Warrior", emoji: "⚔️" },
  { minLevel: 15, title: "Knight", emoji: "⚔️" },
  { minLevel: 20, title: "Champion", emoji: "🏆" },
  { minLevel: 30, title: "Legend", emoji: "👑" },
  { minLevel: 50, title: "Master", emoji: "🎯" },
  { minLevel: 75, title: "Unstoppable", emoji: "💎" },
  { minLevel: 100, title: "Transcendent", emoji: "⚡" },
  { minLevel: 150, title: "God Mode", emoji: "🌟" },
  { minLevel: 200, title: "Mythic", emoji: "🔮" },
  { minLevel: 300, title: "Infinite", emoji: "🌌" },
  { minLevel: 500, title: "The One", emoji: "🌌" },
];

const BADGES = [
  { id: 'first_step', name: 'First Step', emoji: '🌱', desc: 'Complete first task', requirement: 'tasks_completed', target: 1 },
  { id: 'week_warrior', name: 'Week Warrior', emoji: '🔥', desc: '7 day overall streak', requirement: 'overall_streak', target: 7 },
  { id: 'power_user', name: 'Power User', emoji: '💪', desc: 'Complete 100 tasks', requirement: 'tasks_completed', target: 100 },
  { id: 'scholar', name: 'Scholar', emoji: '📚', desc: 'Complete first challenge', requirement: 'challenges_completed', target: 1 },
  { id: 'storyteller', name: 'Storyteller', emoji: '📓', desc: 'Write 30 diary entries', requirement: 'diary_entries', target: 30 },
  { id: 'focused', name: 'Focused', emoji: '🎯', desc: 'Complete 30-day challenge', requirement: 'challenges_completed', target: 1 },
  { id: 'legend_badge', name: 'Legend', emoji: '🏆', desc: 'Reach Level 50', requirement: 'level', target: 50 },
  { id: 'century', name: 'Century', emoji: '👑', desc: '100 day overall streak', requirement: 'overall_streak', target: 100 },
  { id: 'liftoff', name: 'Lift Off', emoji: '🚀', desc: 'Reach Level 10', requirement: 'level', target: 10 },
  { id: 'monthly', name: 'Monthly Master', emoji: '📅', desc: '30 day streak', requirement: 'overall_streak', target: 30 },
  { id: 'backlog_buster', name: 'Backlog Buster', emoji: '🔮', desc: 'Clear 20 backlogs', requirement: 'backlogs_completed', target: 20 },
  { id: 'xp_machine', name: 'XP Machine', emoji: '⚡', desc: 'Earn 5000 total XP', requirement: 'total_xp', target: 5000 },
];

const SEED_STAGES = [
  { minXP: 0, label: "Seed", emoji: "🌱" },
  { minXP: 500, label: "Sprout", emoji: "🌿" },
  { minXP: 2000, label: "Growing", emoji: "🌱🌿" },
  { minXP: 5000, label: "Tree", emoji: "🌳" },
  { minXP: 15000, label: "Forest", emoji: "🌲" },
  { minXP: 50000, label: "Mountain", emoji: "🏔️" },
];

function getTitle(level) {
  let result = TITLES[0];
  for (const t of TITLES) {
    if (level >= t.minLevel) result = t;
  }
  return result;
}

function getSeedStage(xp) {
  let result = SEED_STAGES[0];
  for (const s of SEED_STAGES) {
    if (xp >= s.minXP) result = s;
  }
  return result;
}

function xpForLevel(level) {
  if (level <= 5) return 100 + ((level - 1) * 50);
  return 100 + (level * 50);
}

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good Morning";
  if (hour < 17) return "Good Afternoon";
  if (hour < 21) return "Good Evening";
  return "Good Night";
}

function getTodayStr() {
  return new Date().toISOString().split('T')[0];
}

const defaultState = {
  onboarded: false,
  username: '',
  avatar: '🦊',
  goal: '',
  totalXP: 0,
  currentLevel: 1,
  daysActive: 1,
  startDate: getTodayStr(),
  challenges: [],
  backlogs: [],
  diaryEntries: [],
  dailyTasks: [],
  xpLog: [],
  streaks: {
    overall: { current: 0, best: 0, lastDate: null },
    challenge: { current: 0, best: 0, lastDate: null },
    diary: { current: 0, best: 0, lastDate: null },
    tasks: { current: 0, best: 0, lastDate: null },
  },
  earnedBadges: [],
  settings: {
    theme: 'dark',
    accentColor: 'purple',
    animations: true,
    sounds: true,
  }
};

export function AppProvider({ children }) {
  const [state, setState] = useState(() => {
    const saved = localStorage.getItem('beastmode_data');
    if (saved) {
      try {
        return { ...defaultState, ...JSON.parse(saved) };
      } catch { return defaultState; }
    }
    return defaultState;
  });

  const [xpFloats, setXpFloats] = useState([]);
  const [levelUpData, setLevelUpData] = useState(null);
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    localStorage.setItem('beastmode_data', JSON.stringify(state));
  }, [state]);

  const showToast = (message, type = 'success') => {
    const id = uuidv4();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 3000);
  };

  const showXPFloat = (amount, x, y) => {
    const id = uuidv4();
    setXpFloats(prev => [...prev, { id, amount, x, y }]);
    setTimeout(() => setXpFloats(prev => prev.filter(f => f.id !== id)), 1500);
  };

  const addXP = (amount, source, activityName) => {
    setState(prev => {
      let totalForCalc = prev.totalXP + amount;
      let calcLevel = 1;
      let xpRemaining = totalForCalc;
      while (xpRemaining >= xpForLevel(calcLevel)) {
        xpRemaining -= xpForLevel(calcLevel);
        calcLevel++;
      }

      const leveledUp = calcLevel > prev.currentLevel;

      const newLog = {
        id: uuidv4(),
        amount,
        source,
        activityName,
        timestamp: new Date().toISOString(),
      };

      if (leveledUp) {
        setTimeout(() => {
          setLevelUpData({
            level: calcLevel,
            title: getTitle(calcLevel),
          });
        }, 500);
      }

      return {
        ...prev,
        totalXP: prev.totalXP + amount,
        currentLevel: calcLevel,
        xpLog: [newLog, ...prev.xpLog].slice(0, 100),
      };
    });
  };

  const updateStreak = (type) => {
    const today = getTodayStr();
    setState(prev => {
      const streak = { ...prev.streaks[type] };
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayStr = yesterday.toISOString().split('T')[0];

      if (streak.lastDate === today) return prev;

      if (streak.lastDate === yesterdayStr || streak.lastDate === null) {
        streak.current += 1;
      } else {
        streak.current = 1;
      }
      streak.best = Math.max(streak.best, streak.current);
      streak.lastDate = today;

      return {
        ...prev,
        streaks: { ...prev.streaks, [type]: streak }
      };
    });
  };

  const checkBadges = () => {
    setState(prev => {
      const newBadges = [...prev.earnedBadges];
      const stats = {
        tasks_completed: prev.xpLog.filter(l => l.source === 'task').length,
        challenges_completed: prev.challenges.filter(c => c.status === 'completed').length,
        diary_entries: prev.diaryEntries.length,
        overall_streak: prev.streaks.overall.current,
        level: prev.currentLevel,
        total_xp: prev.totalXP,
        backlogs_completed: prev.backlogs.filter(b => b.status === 'completed').length,
      };

      for (const badge of BADGES) {
        if (!newBadges.includes(badge.id)) {
          const value = stats[badge.requirement] || 0;
          if (value >= badge.target) {
            newBadges.push(badge.id);
            showToast(`🏆 Badge Earned: ${badge.emoji} ${badge.name}!`, 'achievement');
          }
        }
      }

      return { ...prev, earnedBadges: newBadges };
    });
  };

  const completeOnboarding = (data) => {
    setState(prev => ({
      ...prev,
      onboarded: true,
      username: data.username,
      avatar: data.avatar,
      goal: data.goal,
      startDate: getTodayStr(),
      challenges: data.challenge ? [{
        id: uuidv4(),
        name: data.challenge.name,
        description: '',
        category: 'Study',
        emoji: '🎯',
        durationType: data.challenge.duration,
        totalDays: parseInt(data.challenge.duration),
        startDate: getTodayStr(),
        dailyTaskDescription: data.challenge.dailyTask,
        status: 'active',
        streak: { current: 0, best: 0 },
        dailyLogs: [],
        totalXPEarned: 0,
        createdAt: new Date().toISOString(),
      }] : [],
      dailyTasks: data.tasks?.map(t => ({
        id: uuidv4(),
        name: t,
        priority: 'medium',
        category: 'General',
        repeatType: 'daily',
        xpReward: 10,
        isActive: true,
        completedDates: [],
        createdAt: new Date().toISOString(),
      })) || [],
    }));
  };

  const addChallenge = (challenge) => {
    setState(prev => ({
      ...prev,
      challenges: [...prev.challenges, {
        id: uuidv4(),
        ...challenge,
        status: 'active',
        streak: { current: 0, best: 0 },
        dailyLogs: [],
        totalXPEarned: 0,
        startDate: getTodayStr(),
        createdAt: new Date().toISOString(),
      }]
    }));
    showToast('🎯 New challenge created!');
  };

  const completeChallengeDay = (challengeId) => {
    const today = getTodayStr();
    setState(prev => {
      const challenges = prev.challenges.map(c => {
        if (c.id !== challengeId) return c;
        if (c.dailyLogs.find(l => l.date === today)) return c;

        const dayNumber = c.dailyLogs.length + 1;
        const newLog = { date: today, dayNumber, completed: true, xpEarned: 10 };
        const newLogs = [...c.dailyLogs, newLog];

        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayStr = yesterday.toISOString().split('T')[0];
        const lastLog = c.dailyLogs[c.dailyLogs.length - 1];

        let newStreak = { ...c.streak };
        if (!lastLog || lastLog.date === yesterdayStr) {
          newStreak.current += 1;
        } else if (lastLog.date !== today) {
          newStreak.current = 1;
        }
        newStreak.best = Math.max(newStreak.best, newStreak.current);

        let status = c.status;
        let bonus = 0;
        if (newLogs.length >= c.totalDays) {
          status = 'completed';
          bonus = c.totalDays >= 50 ? 500 : 200;
        }

        return {
          ...c,
          dailyLogs: newLogs,
          streak: newStreak,
          totalXPEarned: c.totalXPEarned + 10 + bonus,
          status,
        };
      });

      return { ...prev, challenges };
    });

    addXP(10, 'challenge', 'Daily challenge task');
    updateStreak('challenge');
    showXPFloat(10, window.innerWidth / 2, window.innerHeight / 2);
    showToast('✅ Challenge task complete! +10 XP');
    setTimeout(checkBadges, 500);
  };

  const addBacklog = (backlog) => {
    setState(prev => ({
      ...prev,
      backlogs: [...prev.backlogs, {
        id: uuidv4(),
        ...backlog,
        status: 'pending',
        xpEarned: 0,
        createdAt: new Date().toISOString(),
      }]
    }));
    showToast('📋 Backlog item added!');
  };

  const completeBacklog = (backlogId) => {
    setState(prev => ({
      ...prev,
      backlogs: prev.backlogs.map(b =>
        b.id === backlogId
          ? { ...b, status: 'completed', xpEarned: 20, completedAt: new Date().toISOString() }
          : b
      )
    }));
    addXP(20, 'backlog', 'Backlog item cleared');
    showXPFloat(20, window.innerWidth / 2, window.innerHeight / 2);
    showToast('📋 Backlog cleared! +20 XP');
    setTimeout(checkBadges, 500);
  };

  const addDiaryEntry = (entry) => {
    const today = getTodayStr();
    const exists = state.diaryEntries.find(e => e.date === today);
    if (exists) {
      setState(prev => ({
        ...prev,
        diaryEntries: prev.diaryEntries.map(e =>
          e.date === today ? { ...e, ...entry, updatedAt: new Date().toISOString() } : e
        )
      }));
      showToast('📓 Diary updated!');
    } else {
      setState(prev => ({
        ...prev,
        diaryEntries: [...prev.diaryEntries, {
          id: uuidv4(),
          date: today,
          ...entry,
          wordCount: entry.content?.split(/\s+/).length || 0,
          xpEarned: 15,
          createdAt: new Date().toISOString(),
        }]
      }));
      addXP(15, 'diary', 'Daily diary entry');
      updateStreak('diary');
      showXPFloat(15, window.innerWidth / 2, window.innerHeight / 2);
      showToast('📓 Diary saved! +15 XP');
    }
    setTimeout(checkBadges, 500);
  };

  const addTask = (task) => {
    setState(prev => ({
      ...prev,
      dailyTasks: [...prev.dailyTasks, {
        id: uuidv4(),
        ...task,
        xpReward: 10,
        isActive: true,
        completedDates: [],
        createdAt: new Date().toISOString(),
      }]
    }));
    showToast('✅ Task added!');
  };

  const completeTask = (taskId) => {
    const today = getTodayStr();
    setState(prev => {
      const tasks = prev.dailyTasks.map(t => {
        if (t.id !== taskId) return t;
        if (t.completedDates?.includes(today)) return t;
        return { ...t, completedDates: [...(t.completedDates || []), today] };
      });
      return { ...prev, dailyTasks: tasks };
    });

    addXP(10, 'task', 'Daily task completed');
    updateStreak('tasks');
    showXPFloat(10, window.innerWidth / 2, window.innerHeight / 2);
    showToast('✅ Task done! +10 XP');

    setTimeout(() => {
      const activeTasks = state.dailyTasks.filter(t => t.isActive);
      const today2 = getTodayStr();
      const allDone = activeTasks.every(t =>
        t.completedDates?.includes(today2) || t.id === taskId
      );
      if (allDone && activeTasks.length > 0) {
        addXP(5, 'bonus', 'All tasks completed bonus');
        showToast('🎉 All tasks complete! +5 Bonus XP!');
        updateStreak('overall');
      }
      checkBadges();
    }, 300);
  };

  const deleteTask = (taskId) => {
    setState(prev => ({
      ...prev,
      dailyTasks: prev.dailyTasks.filter(t => t.id !== taskId)
    }));
  };

  const deleteBacklog = (backlogId) => {
    setState(prev => ({
      ...prev,
      backlogs: prev.backlogs.filter(b => b.id !== backlogId)
    }));
  };

  const deleteChallenge = (challengeId) => {
    setState(prev => ({
      ...prev,
      challenges: prev.challenges.filter(c => c.id !== challengeId)
    }));
  };

  const getXPProgress = () => {
    let xpRemaining = state.totalXP;
    let level = 1;
    while (xpRemaining >= xpForLevel(level)) {
      xpRemaining -= xpForLevel(level);
      level++;
    }
    return {
      currentXP: xpRemaining,
      needed: xpForLevel(level),
      percentage: (xpRemaining / xpForLevel(level)) * 100,
    };
  };

  const value = {
    ...state,
    setState,
    getTitle: () => getTitle(state.currentLevel),
    getSeedStage: () => getSeedStage(state.totalXP),
    getGreeting,
    getXPProgress,
    getTodayStr,
    xpFloats,
    levelUpData,
    setLevelUpData,
    toasts,
    showToast,
    showXPFloat,
    addXP,
    updateStreak,
    completeOnboarding,
    addChallenge,
    completeChallengeDay,
    addBacklog,
    completeBacklog,
    addDiaryEntry,
    addTask,
    completeTask,
    deleteTask,
    deleteBacklog,
    deleteChallenge,
    BADGES,
    TITLES,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export const useStore = () => useContext(AppContext);