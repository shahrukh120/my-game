import React, { useState, useEffect } from 'react';
import { ScoreEntry, GameState } from '../types';
import { getLeaderboard, saveScore } from '../services/leaderboardService';
import { getGameOverCommentary } from '../services/geminiService';
import { playCatchSound, playGameOverSound } from '../services/soundService';
import { Trophy, RotateCcw, Play, Loader2, BrainCircuit } from 'lucide-react';

interface UIProps {
  gameState: GameState;
  score: number;
  startGame: () => void;
  resetGame: () => void;
  showLeaderboard: () => void;
  closeLeaderboard: () => void;
}

export const UI: React.FC<UIProps> = ({
  gameState,
  score,
  startGame,
  resetGame,
  showLeaderboard,
  closeLeaderboard,
}) => {
  const [playerName, setPlayerName] = useState('');
  const [scores, setScores] = useState<ScoreEntry[]>([]);
  const [aiMessage, setAiMessage] = useState<string>('');
  const [loadingAi, setLoadingAi] = useState(false);

  // Load leaderboard on mount
  useEffect(() => {
    setScores(getLeaderboard());
  }, [gameState]);

  // Sound Effects: Catch
  useEffect(() => {
    if (score > 0 && gameState === GameState.PLAYING) {
      playCatchSound();
    }
  }, [score, gameState]);

  // Sound Effects & AI: Game Over
  useEffect(() => {
    if (gameState === GameState.GAME_OVER) {
      playGameOverSound();
      
      setLoadingAi(true);
      getGameOverCommentary(score).then(msg => {
        setAiMessage(msg);
        setLoadingAi(false);
      });
    }
  }, [gameState, score]);

  const handleSaveScore = () => {
    if (!playerName.trim()) return;
    saveScore({
      name: playerName,
      score,
      date: Date.now(),
      message: aiMessage
    });
    setPlayerName('');
    showLeaderboard();
  };

  if (gameState === GameState.PLAYING) {
    return (
      <div className="absolute top-0 left-0 w-full p-8 flex justify-between items-start pointer-events-none z-10">
        <div className="flex flex-col gap-1">
            <h2 className="text-sm text-cyan-400 tracking-widest uppercase font-bold">Current Score</h2>
            <div className="text-6xl font-black text-white drop-shadow-[0_0_10px_rgba(255,255,255,0.5)]">
                {score}
            </div>
        </div>
      </div>
    );
  }

  return (
    <div className="absolute inset-0 z-20 flex items-center justify-center pointer-events-none">
      {/* Backdrop Blur */}
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm pointer-events-auto" />

      {/* Content Container */}
      <div className="relative z-30 w-full max-w-md p-8 bg-slate-900/90 border border-cyan-500/30 rounded-2xl shadow-2xl shadow-cyan-500/20 pointer-events-auto">
        
        {/* MENU STATE */}
        {gameState === GameState.MENU && (
          <div className="text-center space-y-8">
            <div className="space-y-2">
                <h1 className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-500 arcade-font tracking-tighter">
                NEON CATCH
                </h1>
                <p className="text-slate-400">Use your mouse to control the paddle.</p>
            </div>
            
            <button 
                onClick={startGame}
                className="group relative w-full py-4 px-6 bg-cyan-500 hover:bg-cyan-400 text-black font-bold text-xl rounded-lg transition-all duration-200 transform hover:scale-105 flex items-center justify-center gap-3"
            >
                <Play className="w-6 h-6 fill-black" />
                START GAME
            </button>
            
            <button 
                onClick={showLeaderboard}
                className="w-full py-3 px-6 bg-transparent border border-slate-600 text-slate-300 hover:text-white hover:border-white rounded-lg transition-colors flex items-center justify-center gap-2"
            >
                <Trophy className="w-5 h-5" />
                Leaderboard
            </button>
          </div>
        )}

        {/* GAME OVER STATE */}
        {gameState === GameState.GAME_OVER && (
          <div className="text-center space-y-6">
            <h2 className="text-3xl font-bold text-white arcade-font">GAME OVER</h2>
            
            <div className="bg-slate-800/50 p-6 rounded-xl border border-slate-700">
                <div className="text-sm text-slate-400 uppercase tracking-wider mb-1">Final Score</div>
                <div className="text-6xl font-black text-cyan-400 mb-4">{score}</div>
                
                {/* AI Commentary */}
                <div className="min-h-[3rem] flex items-center justify-center">
                    {loadingAi ? (
                        <div className="flex items-center gap-2 text-purple-400 text-sm animate-pulse">
                            <Loader2 className="w-4 h-4 animate-spin" />
                            <span className="italic">Analyzing performance...</span>
                        </div>
                    ) : (
                        <div className="text-purple-200 italic text-sm border-t border-slate-700 pt-3">
                            "{aiMessage}"
                        </div>
                    )}
                </div>
            </div>

            <div className="space-y-3">
                <input 
                    type="text" 
                    placeholder="Enter your name" 
                    maxLength={10}
                    value={playerName}
                    onChange={(e) => setPlayerName(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-3 text-center text-white focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 placeholder:text-slate-600"
                />
                
                <div className="grid grid-cols-2 gap-3">
                    <button 
                        onClick={handleSaveScore}
                        disabled={!playerName.trim()}
                        className="py-3 bg-purple-600 hover:bg-purple-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold rounded-lg transition-colors"
                    >
                        Save Score
                    </button>
                    <button 
                        onClick={resetGame}
                        className="py-3 bg-slate-700 hover:bg-slate-600 text-white font-bold rounded-lg transition-colors flex items-center justify-center gap-2"
                    >
                        <RotateCcw className="w-4 h-4" />
                        Try Again
                    </button>
                </div>
            </div>
          </div>
        )}

        {/* LEADERBOARD STATE */}
        {gameState === GameState.LEADERBOARD && (
            <div className="text-center h-full flex flex-col">
                <h2 className="text-2xl font-bold text-yellow-400 mb-6 flex items-center justify-center gap-2 arcade-font">
                    <Trophy className="w-6 h-6" />
                    HALL OF FAME
                </h2>
                
                <div className="flex-1 overflow-y-auto max-h-[300px] space-y-2 pr-2 mb-6 custom-scrollbar">
                    {scores.length === 0 ? (
                        <div className="text-slate-500 py-8">No scores yet. Be the first!</div>
                    ) : (
                        scores.map((entry, idx) => (
                            <div key={idx} className="flex items-center justify-between bg-slate-800/50 p-3 rounded border border-slate-700/50">
                                <div className="flex items-center gap-3">
                                    <div className={`
                                        w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold
                                        ${idx === 0 ? 'bg-yellow-500 text-black' : 
                                          idx === 1 ? 'bg-slate-300 text-black' : 
                                          idx === 2 ? 'bg-amber-700 text-white' : 'bg-slate-700 text-slate-300'}
                                    `}>
                                        {idx + 1}
                                    </div>
                                    <div className="text-left">
                                        <div className="font-bold text-white text-sm">{entry.name}</div>
                                        <div className="text-[10px] text-slate-500">{new Date(entry.date).toLocaleDateString()}</div>
                                    </div>
                                </div>
                                <div className="text-cyan-400 font-mono font-bold">{entry.score}</div>
                            </div>
                        ))
                    )}
                </div>

                <button 
                    onClick={closeLeaderboard}
                    className="w-full py-3 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors font-bold"
                >
                    Back to Menu
                </button>
            </div>
        )}
      </div>
    </div>
  );
};
