import React, { useState, useEffect } from 'react';
import { GameEngine } from './components/GameEngine';
import { Button } from './components/Button';
import { GameState } from './types';
import { Trophy, Play, RotateCcw, Shield, Github, Heart, Zap } from 'lucide-react';
import * as Constants from './constants';

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>(GameState.START);
  const [score, setScore] = useState(0);
  const [finalScore, setFinalScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [stats, setStats] = useState({ 
    hp: Constants.PLAYER_MAX_HP, 
    maxHp: Constants.PLAYER_MAX_HP, 
    energy: Constants.PLAYER_MAX_ENERGY, 
    maxEnergy: Constants.PLAYER_MAX_ENERGY 
  });

  useEffect(() => {
    const saved = localStorage.getItem('galactic-defender-highscore');
    if (saved) {
      setHighScore(parseInt(saved, 10));
    }
  }, []);

  const handleGameOver = (score: number) => {
    setFinalScore(score);
    if (score > highScore) {
      setHighScore(score);
      localStorage.setItem('galactic-defender-highscore', score.toString());
    }
  };

  const startGame = () => {
    setGameState(GameState.PLAYING);
    setScore(0);
  };

  const restartGame = () => {
    setGameState(GameState.START);
    // Slight delay to allow canvas reset visual
    setTimeout(() => {
        setGameState(GameState.PLAYING);
        setScore(0);
    }, 100);
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-2 font-sans text-slate-100 overflow-hidden touch-none">
      
      <div className="relative w-full max-w-lg flex flex-col items-center gap-4">
        
        {/* Header */}
        <header className="flex w-full justify-between items-center bg-slate-900/80 p-3 rounded-xl border border-slate-800 shadow-xl backdrop-blur-sm z-20">
          <div className="flex items-center gap-3">
             <div className="bg-blue-600 p-2 rounded-lg">
                <Shield size={20} className="text-white" />
             </div>
             <div>
                <h1 className="text-lg font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                  Galactic Defender
                </h1>
             </div>
          </div>
          
          <div className="flex gap-4 text-right">
             <div>
                <p className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Score</p>
                <p className="text-xl font-mono text-white leading-none">{score}</p>
             </div>
             <div>
                <p className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Best</p>
                <p className="text-xl font-mono text-yellow-400 leading-none">{highScore}</p>
             </div>
          </div>
        </header>

        {/* HUD - Stats Bar */}
        <div className="w-full grid grid-cols-2 gap-3 z-20">
            {/* HP Bar */}
            <div className="bg-slate-900/90 rounded-lg p-2 border border-slate-800 flex items-center gap-3 shadow-lg">
                <Heart size={20} className="text-red-500 fill-red-500 animate-pulse" />
                <div className="flex-1 flex flex-col gap-1">
                    <div className="flex justify-between text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                        <span>Hull Integrity</span>
                        <span>{stats.hp}/{stats.maxHp}</span>
                    </div>
                    <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden">
                        <div 
                            className="h-full bg-red-500 transition-all duration-300 ease-out"
                            style={{ width: `${(Math.max(0, stats.hp) / stats.maxHp) * 100}%` }}
                        />
                    </div>
                </div>
            </div>

            {/* Energy Bar (Fuel Gauge) */}
            <div className="bg-slate-900/90 rounded-lg p-2 border border-slate-800 flex items-center gap-3 shadow-lg">
                <Zap size={20} className="text-yellow-400 fill-yellow-400" />
                <div className="flex-1 flex flex-col gap-1">
                     <div className="flex justify-between text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                        <span>Weapon Energy</span>
                        <span>{Math.floor(stats.energy)}%</span>
                    </div>
                    <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden">
                        <div 
                            className={`h-full transition-all duration-100 ease-linear ${stats.energy < 20 ? 'bg-red-500' : 'bg-yellow-400'}`}
                            style={{ width: `${(Math.max(0, stats.energy) / stats.maxEnergy) * 100}%` }}
                        />
                    </div>
                </div>
            </div>
        </div>

        {/* Game Container */}
        <div className="relative w-full flex justify-center">
          <GameEngine 
            gameState={gameState} 
            setGameState={setGameState} 
            setScore={setScore}
            setFinalScore={handleGameOver}
            onStatsUpdate={setStats}
          />

          {/* Start Screen Overlay */}
          {gameState === GameState.START && (
            <div className="absolute inset-0 bg-slate-900/80 backdrop-blur-sm flex flex-col items-center justify-center rounded-lg z-10 p-8 text-center">
              <div className="mb-8 animate-pulse">
                <Shield size={64} className="text-blue-500 mx-auto mb-4" />
                <h2 className="text-4xl font-black text-white mb-2">READY PILOT?</h2>
                <p className="text-slate-300 max-w-xs mx-auto">
                  Defend the sector. Use <span className="text-yellow-400 font-bold">Arrow Keys</span> or <span className="text-yellow-400 font-bold">Touch</span> to move.
                </p>
                <p className="text-xs text-slate-400 mt-4">
                  Management your energy carefully!
                </p>
              </div>
              <Button onClick={startGame} variant="primary" className="flex items-center gap-2">
                <Play size={20} fill="currentColor" />
                START MISSION
              </Button>
            </div>
          )}

          {/* Game Over Overlay */}
          {gameState === GameState.GAME_OVER && (
            <div className="absolute inset-0 bg-slate-900/90 backdrop-blur-md flex flex-col items-center justify-center rounded-lg z-10 p-8 text-center">
              <h2 className="text-5xl font-black text-red-500 mb-2 tracking-tighter">GAME OVER</h2>
              
              <div className="bg-slate-800/50 p-6 rounded-2xl border border-slate-700 w-full max-w-xs mb-8">
                 <div className="flex flex-col gap-1 mb-4">
                    <span className="text-sm text-slate-400 uppercase tracking-widest">Final Score</span>
                    <span className="text-5xl font-mono text-white">{finalScore}</span>
                 </div>
                 
                 {finalScore >= highScore && finalScore > 0 && (
                   <div className="flex items-center justify-center gap-2 text-yellow-400 bg-yellow-400/10 py-2 rounded-lg">
                      <Trophy size={16} />
                      <span className="font-bold text-sm">NEW HIGH SCORE!</span>
                   </div>
                 )}
              </div>

              <div className="flex gap-4">
                <Button onClick={restartGame} variant="primary" className="flex items-center gap-2">
                   <RotateCcw size={20} />
                   TRY AGAIN
                </Button>
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};

export default App;