import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Flag } from 'lucide-react';

const RaceTrack = ({ players, localPlayerId }) => {
    return (
        <div className="relative w-full overflow-hidden bg-slate-900/5 backdrop-blur-md rounded-[3rem] p-8 border-4 border-white shadow-2xl">
            {/* Track Markings */}
            <div className="absolute inset-0 pointer-events-none opacity-20">
                <div className="h-full w-full flex flex-col justify-between">
                    {[...Array(10)].map((_, i) => (
                        <div key={i} className="h-0.5 w-full border-t-2 border-dashed border-slate-300" />
                    ))}
                </div>
            </div>

            {/* Start Line */}
            <div className="absolute left-10 top-0 bottom-0 w-2 bg-gradient-to-b from-blue-500 via-transparent to-blue-500 opacity-20" />

            {/* Finish Line */}
            <div className="absolute right-10 top-0 bottom-0 w-12 flex flex-col opacity-30">
                {[...Array(20)].map((_, i) => (
                    <div key={i} className={`h-8 w-12 ${i % 2 === 0 ? 'bg-white' : 'bg-black'}`} />
                ))}
                <Flag className="absolute -top-6 right-0 text-white w-8 h-8 fill-current translate-x-1/2" />
            </div>

            <div className="relative space-y-12 py-8">
                <AnimatePresence mode="popLayout">
                    {Object.values(players).map((player) => (
                        <motion.div
                            layout
                            key={player.id}
                            initial={{ x: -100, opacity: 0 }}
                            animate={{ x: `${player.position}%`, opacity: 1 }}
                            transition={{ type: 'spring', damping: 20, stiffness: 100 }}
                            className="relative flex items-center h-16 group"
                        >
                            {/* Lane */}
                            <div className="absolute -left-20 right-0 h-1 bg-slate-200/50 rounded-full -z-10 group-hover:bg-slate-300 transition-colors" />

                            {/* Player Avatar */}
                            <div className="relative flex flex-col items-center">
                                <div className="absolute -top-12 whitespace-nowrap px-3 py-1 bg-white/90 backdrop-blur rounded-full shadow-lg border border-slate-100 flex items-center gap-2">
                                    <div className="w-2 h-2 rounded-full animate-pulse" style={{ backgroundColor: player.color }} />
                                    <span className="text-xs font-black text-slate-800 uppercase tracking-tight">
                                        {player.name} {player.id === localPlayerId ? '(YOU)' : ''}
                                    </span>
                                </div>

                                <div
                                    className="w-14 h-14 rounded-2xl flex items-center justify-center shadow-xl relative overflow-hidden group-hover:scale-110 transition-transform cursor-pointer border-2"
                                    style={{ backgroundColor: player.color, borderColor: 'white' }}
                                >
                                    <Sparkles className="w-8 h-8 text-white animate-pulse" />

                                    {/* Subtle Glow */}
                                    <div className="absolute inset-0 bg-white/20 animate-pulse duration-[2s]" />
                                </div>

                                {/* Distance Trace */}
                                <div className="mt-2 text-[10px] font-black text-slate-400">
                                    {Math.round(player.position)}%
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>

            {!Object.keys(players).length && (
                <div className="flex flex-col items-center justify-center py-20 text-slate-400 italic">
                    Waiting for Oracles to join...
                </div>
            )}
        </div>
    );
};

export default RaceTrack;
