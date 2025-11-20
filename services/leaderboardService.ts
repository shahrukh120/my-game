import { ScoreEntry } from '../types';

const STORAGE_KEY = 'neon_catch_leaderboard';

export const getLeaderboard = (): ScoreEntry[] => {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    console.error("Failed to load leaderboard", e);
    return [];
  }
};

export const saveScore = (entry: ScoreEntry): ScoreEntry[] => {
  const current = getLeaderboard();
  const updated = [...current, entry]
    .sort((a, b) => b.score - a.score)
    .slice(0, 10); // Keep top 10
  
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  return updated;
};
