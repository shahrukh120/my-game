export interface ScoreEntry {
  name: string;
  score: number;
  message?: string;
  date: number;
}

export interface BallData {
  id: string;
  x: number;
  y: number;
  speed: number;
  color: string;
}

export enum GameState {
  MENU = 'MENU',
  PLAYING = 'PLAYING',
  GAME_OVER = 'GAME_OVER',
  LEADERBOARD = 'LEADERBOARD'
}
