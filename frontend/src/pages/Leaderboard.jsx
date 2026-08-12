import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { Trophy, Award, Flame, Zap, CheckCircle2, Mic } from 'lucide-react';

export default function Leaderboard() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadLeaderboard();
  }, []);

  const loadLeaderboard = async () => {
    try {
      setLoading(true);
      const data = await api.getLeaderboard();
      setUsers(data);
    } catch (err) {
      console.error('Leaderboard error:', err);
      // Fallback mock leaderboard
      setUsers([
        { rank: 1, user_name: 'Alex Morgan', avatar_url: 'https://api.dicebear.com/7.x/bottts/svg?seed=Alex', target_role: 'Full Stack Engineer', xp: 4500, problems_solved: 38, interviews_completed: 6, streak: 14 },
        { rank: 2, user_name: 'Devin Chen', avatar_url: 'https://api.dicebear.com/7.x/bottts/svg?seed=Devin', target_role: 'Backend Architect', xp: 3850, problems_solved: 32, interviews_completed: 5, streak: 11 },
        { rank: 3, user_name: 'Sophia Rodriguez', avatar_url: 'https://api.dicebear.com/7.x/bottts/svg?seed=Sophia', target_role: 'AI Engineer', xp: 3200, problems_solved: 28, interviews_completed: 4, streak: 9 },
        { rank: 4, user_name: 'Marcus Vance', avatar_url: 'https://api.dicebear.com/7.x/bottts/svg?seed=Marcus', target_role: 'Frontend Lead', xp: 2900, problems_solved: 25, interviews_completed: 3, streak: 7 }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white flex items-center gap-2">
            <Trophy className="w-6 h-6 text-amber-400" />
            <span>Global Candidate Leaderboard</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Top candidate rankings based on coding challenge accuracy, interview scores, and activity streaks.
          </p>
        </div>
      </div>

      {/* Top 3 Podium Showcase */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
        {users.slice(0, 3).map((u, i) => {
          const rankColors = [
            'from-amber-500/20 to-yellow-600/10 border-amber-500/40 text-amber-400',
            'from-slate-400/20 to-slate-500/10 border-slate-400/40 text-slate-300',
            'from-amber-700/20 to-amber-800/10 border-amber-700/40 text-amber-500'
          ];
          return (
            <div key={i} className={`glass-card p-6 border bg-gradient-to-b ${rankColors[i]} text-center space-y-3 relative`}>
              <div className="absolute top-3 right-3 text-lg font-black font-mono">
                #{u.rank}
              </div>

              <div className="w-16 h-16 rounded-full bg-slate-900 border-2 border-current mx-auto overflow-hidden p-1 shadow-lg">
                <img src={u.avatar_url} alt={u.user_name} className="w-full h-full object-cover rounded-full" />
              </div>

              <div>
                <h3 className="text-base font-bold text-white">{u.user_name}</h3>
                <p className="text-xs text-slate-400">{u.target_role}</p>
              </div>

              <div className="pt-2 flex items-center justify-center gap-4 text-xs font-bold">
                <span className="flex items-center gap-1 text-violet-400">
                  <Zap className="w-3.5 h-3.5" /> {u.xp} XP
                </span>
                <span className="flex items-center gap-1 text-amber-400">
                  <Flame className="w-3.5 h-3.5" /> {u.streak} Days
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Leaderboard Table */}
      <div className="glass-card overflow-hidden border-slate-800">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-950/80 text-slate-400 uppercase font-bold text-[10px] tracking-wider border-b border-slate-800">
            <tr>
              <th className="px-6 py-4">Rank</th>
              <th className="px-6 py-4">Candidate</th>
              <th className="px-6 py-4">Target Role</th>
              <th className="px-6 py-4">Problems Solved</th>
              <th className="px-6 py-4">Mock Interviews</th>
              <th className="px-6 py-4 text-right">Experience XP</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-800/60 font-medium text-slate-300">
            {users.map((u) => (
              <tr key={u.rank} className="hover:bg-slate-900/50 transition-colors">
                <td className="px-6 py-4 font-bold text-slate-200 font-mono">#{u.rank}</td>
                <td className="px-6 py-4 flex items-center gap-3">
                  <img src={u.avatar_url} alt="" className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700" />
                  <span className="font-bold text-slate-100">{u.user_name}</span>
                </td>
                <td className="px-6 py-4 text-slate-400">{u.target_role}</td>
                <td className="px-6 py-4">
                  <span className="flex items-center gap-1 font-bold text-cyan-400">
                    <CheckCircle2 className="w-3.5 h-3.5" /> {u.problems_solved}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <span className="flex items-center gap-1 font-bold text-violet-400">
                    <Mic className="w-3.5 h-3.5" /> {u.interviews_completed}
                  </span>
                </td>
                <td className="px-6 py-4 text-right font-extrabold text-amber-400 font-mono text-sm">
                  {u.xp} XP
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
