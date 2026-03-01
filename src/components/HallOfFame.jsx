import React from 'react';
import { Trophy, Clock, Medal } from 'lucide-react';
import { format } from 'date-fns';

const HallOfFame = ({ leaderboard }) => {
    return (
        <div className="bg-white rounded-3xl p-6 shadow-xl border border-slate-100">
            <div className="flex items-center gap-3 mb-6">
                <div className="p-3 bg-amber-100 rounded-xl">
                    <Trophy className="w-6 h-6 text-amber-600" />
                </div>
                <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tight">Hall of Fame</h2>
            </div>

            <div className="space-y-4">
                {leaderboard.length === 0 ? (
                    <div className="text-center py-8 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                        <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">No records yet</p>
                    </div>
                ) : (
                    leaderboard.map((entry, index) => (
                        <div
                            key={`${entry.name}-${entry.ts}-${index}`}
                            className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100 transition-all hover:translate-x-1"
                        >
                            <div className="flex items-center gap-4">
                                <div className={`w-8 h-8 rounded-full flex items-center justify-center font-black text-sm ${index === 0 ? 'bg-amber-400 text-white' :
                                        index === 1 ? 'bg-slate-300 text-slate-700' :
                                            index === 2 ? 'bg-amber-600 text-white' : 'bg-slate-200 text-slate-500'
                                    }`}>
                                    {index + 1}
                                </div>
                                <div>
                                    <div className="font-black text-slate-800 uppercase tracking-tight">{entry.name}</div>
                                    <div className="text-[10px] text-slate-400 font-bold uppercase">
                                        {entry.ts ? format(new Date(entry.ts), 'dd MMM yyyy') : '--'}
                                    </div>
                                </div>
                            </div>
                            <div className="flex items-center gap-2 text-blue-600 font-black text-lg">
                                <Clock className="w-4 h-4" />
                                {(entry.time / 1000).toFixed(2)}s
                            </div>
                        </div>
                    ))
                )}
            </div>

            <div className="mt-8 pt-6 border-t border-slate-100 flex items-center justify-center gap-2 text-slate-400">
                <Medal className="w-4 h-4" />
                <span className="text-[10px] uppercase font-black tracking-[0.2em]">MQTT Retained Records</span>
            </div>
        </div>
    );
};

export default HallOfFame;
