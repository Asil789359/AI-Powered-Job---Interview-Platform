import React from 'react';
import { 
  LayoutDashboard, 
  FileText, 
  Brain, 
  Code2, 
  Target, 
  Mic, 
  Trophy, 
  ShieldCheck,
  ChevronRight
} from 'lucide-react';

export default function Sidebar({ activeTab, setActiveTab, currentUser }) {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, badge: null },
    { id: 'resume', label: 'Resume AI Analyzer', icon: FileText, badge: 'ATS' },
    { id: 'aptitude', label: 'Aptitude Tests', icon: Brain, badge: null },
    { id: 'coding', label: 'Coding IDE', icon: Code2, badge: 'Judge' },
    { id: 'dsa', label: 'DSA Tracker', icon: Target, badge: null },
    { id: 'interview', label: 'AI Mock Interview', icon: Mic, badge: 'Live AI' },
    { id: 'leaderboard', label: 'Leaderboard', icon: Trophy, badge: null },
  ];

  if (currentUser && currentUser.role === 'admin') {
    navItems.push({ id: 'admin', label: 'Admin Panel', icon: ShieldCheck, badge: 'System' });
  }

  return (
    <aside className="w-64 bg-slate-950/60 backdrop-blur-md border-r border-slate-800/80 p-4 flex flex-col justify-between shrink-0 min-h-[calc(100vh-65px)]">
      <div className="space-y-1.5">
        <p className="px-3 text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2">Main Navigation</p>
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                isActive 
                  ? 'bg-gradient-to-r from-cyan-500/20 to-violet-500/10 text-cyan-400 border border-cyan-500/30 shadow-lg shadow-cyan-500/5' 
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/80 border border-transparent'
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon className={`w-4 h-4 ${isActive ? 'text-cyan-400' : 'text-slate-400'}`} />
                <span>{item.label}</span>
              </div>

              {item.badge && (
                <span className={`text-[10px] px-2 py-0.5 rounded-md font-semibold ${
                  isActive 
                    ? 'bg-cyan-500 text-slate-950' 
                    : 'bg-slate-800 text-slate-400'
                }`}>
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Career Goal Banner */}
      <div className="glass-card p-4 rounded-xl text-center mt-6">
        <div className="w-8 h-8 rounded-lg bg-violet-500/20 border border-violet-500/30 text-violet-400 flex items-center justify-center mx-auto mb-2">
          <Target className="w-4 h-4" />
        </div>
        <h4 className="text-xs font-semibold text-slate-200">Interview Readiness</h4>
        <p className="text-[11px] text-slate-400 mt-1">Practice mock interviews & solve 3 coding problems daily.</p>
        <button 
          onClick={() => setActiveTab('interview')}
          className="mt-3 w-full py-1.5 rounded-lg bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 text-xs font-semibold border border-cyan-500/30 transition-colors flex items-center justify-center gap-1"
        >
          <span>Start AI Interview</span>
          <ChevronRight className="w-3 h-3" />
        </button>
      </div>
    </aside>
  );
}
