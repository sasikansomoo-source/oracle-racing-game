import React, { useState, useEffect, useCallback, useRef } from 'react';
import JoinScreen from './components/JoinScreen';
import RaceTrack from './components/RaceTrack';
import HallOfFame from './components/HallOfFame';
import { mqttManager } from './utils/mqtt-manager';
import { Trophy, Timer, Zap, LogOut, ChevronRight } from 'lucide-react';
import confetti from 'canvas-confetti';

function App() {
  const [player, setLocalPlayer] = useState(null);
  const [players, setPlayers] = useState({});
  const [leaderboard, setLeaderboard] = useState([]);
  const [gameState, setGameState] = useState('lobby'); // lobby, racing, finished
  const [startTime, setStartTime] = useState(null);
  const [finishTime, setFinishTime] = useState(null);

  const playersRef = useRef({});
  const BASE_TOPIC = 'oracle-race';

  // MQTT Message Handler
  const handleMqttMessage = useCallback((topic, data) => {
    const parts = topic.split('/');
    const type = parts[1];

    if (type === 'state') {
      setPlayers(prev => {
        const newPlayers = { ...prev, [data.id]: data };
        playersRef.current = newPlayers;
        return newPlayers;
      });
    } else if (type === 'join') {
      setPlayers(prev => ({ ...prev, [data.id]: { ...data, position: 0 } }));
    } else if (type === 'leave') {
      setPlayers(prev => {
        const next = { ...prev };
        delete next[data.id];
        return next;
      });
    } else if (type === 'hall-of-fame') {
      const index = parseInt(parts[2]);
      setLeaderboard(prev => {
        const next = [...prev];
        next[index] = data;
        // Filter out nulls/empties and sort
        return next.filter(Boolean).sort((a, b) => a.time - b.time);
      });
    } else if (type === 'win') {
      // Logic handled locally for the winner, 
      // but we could show a global announcement here
    }
  }, []);

  useEffect(() => {
    mqttManager.on('onMessage', handleMqttMessage);
    return () => mqttManager.disconnect();
  }, [handleMqttMessage]);

  const handleJoin = (name, color) => {
    const newPlayer = { id: mqttManager.playerId, name, color, position: 0 };
    setLocalPlayer(newPlayer);
    mqttManager.connect(name, color);
    setGameState('racing');
    setStartTime(Date.now());
  };

  const handleKeyPress = useCallback((e) => {
    if (e.code === 'Space' && gameState === 'racing' && player) {
      e.preventDefault();

      setLocalPlayer(prev => {
        const nextPos = Math.min(prev.position + 2, 100);
        const updated = { ...prev, position: nextPos };

        // Sync to MQTT
        mqttManager.publishState(updated);

        // Check for win
        if (nextPos >= 100 && gameState !== 'finished') {
          const time = Date.now() - startTime;
          setFinishTime(time);
          setGameState('finished');
          mqttManager.publishWin(prev.name, time);

          confetti({
            particleCount: 150,
            spread: 70,
            origin: { y: 0.6 },
            colors: [prev.color, '#ffffff', '#fbbf24']
          });

          // Update Leaderboard Logic
          const newEntry = { name: prev.name, time, ts: Date.now() };
          const updatedLeaderboard = [...leaderboard, newEntry]
            .sort((a, b) => a.time - b.time)
            .slice(0, 5);

          mqttManager.updateHallOfFame(updatedLeaderboard);
        }

        return updated;
      });
    }
  }, [gameState, player, startTime, leaderboard]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [handleKeyPress]);

  if (gameState === 'lobby') {
    return <JoinScreen onJoin={handleJoin} />;
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-blue-100 p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-8">

        {/* Header */}
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-white p-6 md:p-8 rounded-[2.5rem] shadow-xl border border-slate-100">
          <div className="flex items-center gap-4">
            <div className="p-4 bg-blue-600 rounded-2xl shadow-lg shadow-blue-500/20 text-white">
              <Zap className="w-8 h-8 fill-current" />
            </div>
            <div>
              <h1 className="text-3xl font-black tracking-tight text-slate-900 uppercase">Oracle Grand Prix</h1>
              <div className="flex items-center gap-2 text-slate-400 font-bold text-xs uppercase tracking-widest">
                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                Live MQTT Racing Arena
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="bg-slate-50 px-6 py-4 rounded-2xl border border-slate-100 flex items-center gap-3">
              <Timer className="w-6 h-6 text-blue-500" />
              <div className="text-2xl font-black text-slate-800 tabular-nums">
                {gameState === 'finished'
                  ? (finishTime / 1000).toFixed(2)
                  : ((Date.now() - (startTime || Date.now())) / 1000).toFixed(1)}s
              </div>
            </div>

            <button
              onClick={() => window.location.reload()}
              className="p-4 bg-slate-100 hover:bg-slate-200 text-slate-500 rounded-2xl transition-colors"
            >
              <LogOut className="w-6 h-6" />
            </button>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Main Race Area */}
          <main className="lg:col-span-8 space-y-8">
            <div className="bg-white p-4 md:p-10 rounded-[3.5rem] shadow-2xl border border-slate-100">
              <div className="flex items-center justify-between mb-8 px-4">
                <h2 className="text-2xl font-black uppercase tracking-tight flex items-center gap-3">
                  <Flag className="w-6 h-6 text-blue-600" />
                  Live Track
                </h2>
                <div className="px-4 py-1 bg-blue-50 text-blue-600 rounded-full text-xs font-black uppercase tracking-widest">
                  {Object.keys(players).length + (player ? 1 : 0)} Oracles Active
                </div>
              </div>

              <RaceTrack
                players={player ? { ...players, [player.id]: player } : players}
                localPlayerId={player?.id}
              />

              {gameState === 'racing' && (
                <div className="mt-12 text-center animate-bounce">
                  <div className="inline-flex items-center gap-4 px-8 py-5 bg-blue-600 text-white rounded-3xl shadow-2xl shadow-blue-500/40">
                    <div className="p-2 bg-white/20 rounded-lg">
                      <span className="font-black text-xl">SPACE</span>
                    </div>
                    <span className="text-xl font-black tracking-tight uppercase">Tap to accelerate!</span>
                  </div>
                </div>
              )}

              {gameState === 'finished' && (
                <div className="mt-12 p-8 bg-green-50 border-2 border-green-200 rounded-[2.5rem] text-center animate-in zoom-in duration-500">
                  <div className="inline-flex p-4 bg-green-500 rounded-2xl mb-4 text-white shadow-lg">
                    <Trophy className="w-10 h-10" />
                  </div>
                  <h2 className="text-4xl font-black text-green-900 mb-2 uppercase tracking-tight">Finish Line Reached!</h2>
                  <p className="text-green-700 font-bold text-lg mb-6">You finished in {(finishTime / 1000).toFixed(2)} seconds</p>
                  <button
                    onClick={() => {
                      setGameState('racing');
                      setLocalPlayer(p => ({ ...p, position: 0 }));
                      setStartTime(Date.now());
                      mqttManager.publishState({ ...player, position: 0 });
                    }}
                    className="px-8 py-4 bg-green-600 hover:bg-green-700 text-white rounded-2xl font-black flex items-center gap-2 mx-auto transition-all active:scale-95"
                  >
                    RACE AGAIN <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              )}
            </div>
          </main>

          {/* Leaderboard Sidebar */}
          <aside className="lg:col-span-4 space-y-8">
            <HallOfFame leaderboard={leaderboard} />

            {/* Player Card */}
            {player && (
              <div className="bg-white p-6 rounded-3xl shadow-xl border border-slate-100 flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl flex items-center justify-center text-white font-black text-xs" style={{ backgroundColor: player.color }}>
                  YOU
                </div>
                <div>
                  <div className="font-black text-slate-800 uppercase leading-none">{player.name}</div>
                  <div className="text-[10px] text-slate-400 font-bold uppercase mt-1 tracking-widest">Session: {player.id}</div>
                </div>
              </div>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
}

export default App;
