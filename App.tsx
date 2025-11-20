import React, { useState, useCallback } from 'react';
import { GameScene } from './components/GameScene';
import { UI } from './components/UI';
import { GameState } from './types';

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>(GameState.MENU);
  const [score, setScore] = useState(0);

  const startGame = () => {
    setScore(0);
    setGameState(GameState.PLAYING);
  };

  const handleScore = useCallback(() => {
    setScore((prev) => prev + 1);
  }, []);

  const handleGameOver = useCallback(() => {
    setGameState(GameState.GAME_OVER);
  }, []);

  const showLeaderboard = () => {
    setGameState(GameState.LEADERBOARD);
  };

  const closeLeaderboard = () => {
    setGameState(GameState.MENU);
  };

  const resetGame = () => {
    setScore(0);
    setGameState(GameState.PLAYING);
  };

  return (
    <div className="relative w-full h-screen bg-slate-900 overflow-hidden">
      {/* 3D Scene Background - Always mounted to preserve context, but active state controlled via props */}
      <GameScene 
        isPlaying={gameState === GameState.PLAYING}
        score={score}
        onScore={handleScore}
        onGameOver={handleGameOver}
      />

      {/* UI Overlay */}
      <UI 
        gameState={gameState}
        score={score}
        startGame={startGame}
        resetGame={resetGame}
        showLeaderboard={showLeaderboard}
        closeLeaderboard={closeLeaderboard}
      />
    </div>
  );
};

export default App;