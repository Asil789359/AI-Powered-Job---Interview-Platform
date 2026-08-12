import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { 
  Radar, 
  RadarChart, 
  PolarGrid, 
  PolarAngleAxis, 
  PolarRadiusAxis, 
  ResponsiveContainer 
} from 'recharts';
import { 
  Award, 
  Code2, 
  Mic, 
  FileText, 
  Zap, 
  Flame, 
  ChevronRight, 
  TrendingUp, 
  CheckCircle2, 
  ArrowUpRight 
} from 'lucide-react';

export default function Dashboard({ setActiveTab }) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      setLoading(true);
      const data = await api.getDashboardStats();
      setStats(data);
    } catch (err) {
      console.error('Failed to load dashboard:', err);
      // Fallback mock stats if offline
      setStats({
        readiness_score: 84,
        xp: 1850,
        streak: 7,
        problems_solved: 28,
        interviews_completed: 4,
        resume_ats_score: 82,
        radar_skills: [
          { skill: 'Data Structures', score: 85 },
          { skill: 'System Design', score: 78 },
          { skill: 'Aptitude & Math', score: 90 },
          { skill: 'Communication', score: 88 },
          { skill: 'Resume ATS', score: 82 },
          { skill: 'CS Fundamentals', score: 84 },
        ],
        recent_activity: [
          { id: 1, title: 'Completed Two Sum Coding Challenge', time: '2 hours ago', type: 'coding', xp: '+100 XP' },
          { id: 2, title: 'Completed Senior Tech Lead Mock Interview', time: '1 day ago', type: 'interview', xp: '+150 XP' },
          { id: 3, title: 'Scored 90% on Quantitative Aptitude Test', time: '2 days ago', type: 'aptitude', xp: '+60 XP' },
        ]
      });
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 border-4 border-cyan-500/30 border-t-cyan-400 rounded-full animate-spin"></div>
          <p className="text-slate-400 text-sm font-medium">Computing Job Readiness Index...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Top Welcome & Readiness Banner */}
      <div className="glass-card p-6 md:p-8 relative overflow-hidden bg-gradient-to-r from-slate-900 via-slate-900/90 to-cyan-950/40 border-cyan-500/20">
        <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 relative z-10">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>AI Job Readiness Rating</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">
              Ready for <span className="gradient-text">Top Tech Interviews</span>
            </h1>
            <p className="text-slate-400 text-sm leading-relaxed">
              Your overall readiness index is calculated across live mock interviews, problem solving speed, aptitude accuracy, and resume ATS score.
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button onClick={() => setActiveTab('interview')} className="gradient-btn text-xs">
                <Mic className="w-4 h-4" />
                <span>Start Mock Interview</span>
              </button>
              <button onClick={() => setActiveTab('coding')} className="px-4 py-2 rounded-xl bg-slate-800/80 hover:bg-slate-800 text-slate-200 text-xs font-semibold border border-slate-700 transition-colors flex items-center gap-2">
                <Code2 className="w-4 h-4 text-cyan-400" />
                <span>Solve Coding Challenge</span>
              </button>
            </div>
          </div>

          {/* Readiness Meter Gauge */}
          <div className="flex items-center gap-6 glass-card p-4 rounded-2xl bg-slate-950/80 border-cyan-500/30 shrink-0">
            <div className="relative w-28 h-28 flex items-center justify-center">
              <svg className="w-full h-full transform -rotate-90">
                <circle cx="56" cy="56" r="48" stroke="currentColor" strokeWidth="8" className="text-slate-800" fill="transparent" />
                <circle 
                  cx="56" 
                  cy="56" 
                  r="48" 
                  stroke="currentColor" 
                  strokeWidth="8" 
                  className="text-cyan-400 transition-all duration-1000 ease-out" 
                  strokeDasharray={301.59}
                  strokeDashoffset={301.59 * (1 - (stats?.readiness_score || 84) / 100)}
                  strokeLinecap="round"
                  fill="transparent" 
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-2xl font-extrabold text-white">{stats?.readiness_score || 84}%</span>
                <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Ready</span>
              </div>
            </div>
            <div className="space-y-1 text-left">
              <div className="text-xs font-bold text-slate-300">Readiness Status</div>
              <div className="text-sm font-extrabold text-emerald-400 flex items-center gap-1">
                <TrendingUp className="w-4 h-4" /> High Market Match
              </div>
              <p className="text-[11px] text-slate-400 max-w-[140px]">Top 15% candidate profile for Senior Engineering roles.</p>
            </div>
          </div>
        </div>
      </div>

      {/* 4 Core Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-card p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Total Solved</span>
            <div className="w-9 h-9 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 flex items-center justify-center">
              <Code2 className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-2xl font-extrabold text-white">{stats?.problems_solved || 28}</div>
            <div className="text-xs text-slate-400 mt-1 flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>DSA & Algo Challenges</span>
            </div>
          </div>
        </div>

        <div className="glass-card p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">AI Mock Interviews</span>
            <div className="w-9 h-9 rounded-xl bg-violet-500/10 border border-violet-500/30 text-violet-400 flex items-center justify-center">
              <Mic className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-2xl font-extrabold text-white">{stats?.interviews_completed || 4}</div>
            <div className="text-xs text-slate-400 mt-1 flex items-center gap-1">
              <Award className="w-3.5 h-3.5 text-violet-400" />
              <span>Avg Score: 86%</span>
            </div>
          </div>
        </div>

        <div className="glass-card p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Resume ATS Score</span>
            <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-center justify-center">
              <FileText className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-2xl font-extrabold text-white">{stats?.resume_ats_score || 82}/100</div>
            <div className="text-xs text-slate-400 mt-1 flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
              <span>Matched for Full Stack</span>
            </div>
          </div>
        </div>

        <div className="glass-card p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Total Experience XP</span>
            <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400 flex items-center justify-center">
              <Zap className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-2xl font-extrabold text-white">{stats?.xp || 1850} XP</div>
            <div className="text-xs text-slate-400 mt-1 flex items-center gap-1">
              <Flame className="w-3.5 h-3.5 text-amber-400" />
              <span>{stats?.streak || 7} Day Activity Streak</span>
            </div>
          </div>
        </div>
      </div>

      {/* Recharts Skill Radar & Recent Activity Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Radar Skill Breakdown */}
        <div className="lg:col-span-2 glass-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-white">Skill Matrix & Competency Radar</h3>
              <p className="text-xs text-slate-400">Evaluated against top tier tech company standards.</p>
            </div>
            <span className="text-xs px-2.5 py-1 rounded-lg bg-slate-800 text-slate-300 font-semibold border border-slate-700">
              Updated Live
            </span>
          </div>

          <div className="h-72 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="80%" data={stats?.radar_skills || []}>
                <PolarGrid stroke="rgba(255,255,255,0.1)" />
                <PolarAngleAxis dataKey="skill" stroke="#94a3b8" tick={{ fill: '#cbd5e1', fontSize: 11 }} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} stroke="#475569" />
                <Radar name="Candidate Competency" dataKey="score" stroke="#06b6d4" fill="#06b6d4" fillOpacity={0.35} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Activity Stream */}
        <div className="glass-card p-6 space-y-4 flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-white mb-1">Recent Activity Log</h3>
            <p className="text-xs text-slate-400 mb-4">Your latest milestones and test submissions.</p>

            <div className="space-y-3.5">
              {(stats?.recent_activity || []).map((act) => (
                <div key={act.id} className="flex items-start gap-3 p-3 rounded-xl bg-slate-900/60 border border-slate-800/80 hover:border-slate-700 transition-colors">
                  <div className="p-2 rounded-lg bg-cyan-500/10 text-cyan-400 shrink-0 mt-0.5">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-slate-200 truncate">{act.title}</p>
                    <p className="text-[10px] text-slate-400 mt-0.5">{act.time}</p>
                  </div>
                  <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-violet-500/20 text-violet-300 border border-violet-500/30 shrink-0">
                    {act.xp}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <button 
            onClick={() => setActiveTab('leaderboard')}
            className="w-full mt-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 text-xs font-semibold border border-slate-800 transition-colors flex items-center justify-center gap-1.5"
          >
            <span>View Global Leaderboard</span>
            <ArrowUpRight className="w-4 h-4 text-cyan-400" />
          </button>
        </div>
      </div>
    </div>
  );
}

function Sparkles(props) {
  return (
    <svg {...props} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
    </svg>
  );
}
