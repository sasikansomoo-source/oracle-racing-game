import React, { useState } from 'react';
import { User, Play, Sparkles } from 'lucide-react';

const JoinScreen = ({ onJoin }) => {
    const [name, setName] = useState('');
    const [color, setColor] = useState('#3b82f6');

    const COLORS = [
        '#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#06b6d4', '#475569'
    ];

    const handleSubmit = (e) => {
        e.preventDefault();
        if (name.trim()) {
            onJoin(name.trim(), color);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/90 backdrop-blur-xl p-4">
            <div className="w-full max-w-md bg-white rounded-3xl p-8 shadow-2xl border border-slate-100 animate-in fade-in zoom-in duration-500">
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center p-4 bg-blue-100 rounded-2xl mb-4">
                        <Sparkles className="w-10 h-10 text-blue-600" />
                    </div>
                    <h1 className="text-4xl font-black text-slate-900 tracking-tight">ORACLE RACE</h1>
                    <p className="text-slate-500 font-medium">Real-time MQTT Multiplayer</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="space-y-2">
                        <label className="text-sm font-bold text-slate-700 ml-1 uppercase tracking-wider">Choose Nickname</label>
                        <div className="relative">
                            <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
                            <input
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="Your Oracle name..."
                                className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all text-lg font-bold"
                                maxLength={15}
                                required
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-bold text-slate-700 ml-1 uppercase tracking-wider">Select Color</label>
                        <div className="flex flex-wrap gap-3 p-1">
                            {COLORS.map((c) => (
                                <button
                                    key={c}
                                    type="button"
                                    onClick={() => setColor(c)}
                                    className={`w-10 h-10 rounded-full transition-all duration-300 transform hover:scale-110 ${color === c ? 'ring-4 ring-offset-2 ring-blue-500 scale-125 shadow-lg' : ''
                                        }`}
                                    style={{ backgroundColor: c }}
                                />
                            ))}
                        </div>
                    </div>

                    <button
                        type="submit"
                        className="w-full py-5 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl font-black text-xl shadow-xl shadow-blue-500/30 transition-all active:scale-95 flex items-center justify-center gap-3"
                    >
                        <Play className="w-6 h-6 fill-current" />
                        ENTER ARENA
                    </button>
                </form>
            </div>
        </div>
    );
};

export default JoinScreen;
