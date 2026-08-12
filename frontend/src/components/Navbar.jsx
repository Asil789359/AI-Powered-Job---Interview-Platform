import React from 'react';
import { Zap, Flame, Shield, User, LogOut, Code2, BrainCircuit } from 'lucide-react';

export default function Navbar({ currentUser, onOpenAuth, onLogout, activeTab, setActiveTab }) {
  return (
    <header className="sticky top-0 z-50 bg-slate-950/80 backdrop-blur-xl border-b border-slate-800/80 px-6 py-3.5 flex items-center justify-between">
      {/* Brand Logo */}
      <div 
        className="flex items-center gap-3 cursor-pointer group"
        onClick={() => setActiveTab('dashboard')}
      >
        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-500 via-blue-600 to-violet-600 flex items-center justify-center shadow-lg shadow-cyan-500/20 group-hover:scale-105 transition-transform">
          <BrainCircuit className="w-6 h-6 text-white" />
        </div>
        <div>
          <span className="font-extrabold text-xl tracking-tight text-white flex items-center gap-1.5 font-heading">
            CareerNexus <span className="text-xs px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">AI</span>
          </span>
          <p className="text-[11px] text-slate-400 font-medium">Job Readiness & Mock Interview Master</p>
        </div>
      </div>

      {/* Center Status / Target Role Pill */}
      {currentUser && (
        <div className="hidden md:flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-900/90 border border-slate-800 text-xs">
          <span className="text-slate-400">Target Role:</span>
          <span className="font-semibold text-cyan-400">{currentUser.target_role || 'Full Stack Engineer'}</span>
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
        </div>
      )}

      {/* Right Stats & Auth Controls */}
      <div className="flex items-center gap-4">
        {currentUser ? (
          <>
            {/* Streak Pill */}
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-semibold">
              <Flame className="w-4 h-4 fill-amber-400 text-amber-400" />
              <span>{currentUser.streak || 5} Day Streak</span>
            </div>

            {/* XP Pill */}
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-violet-500/10 border border-violet-500/20 text-violet-300 text-xs font-semibold">
              <Zap className="w-4 h-4 text-violet-400 fill-violet-400" />
              <span>{currentUser.xp || 1250} XP</span>
            </div>

            {/* Role Badge */}
            {currentUser.role === 'admin' && (
              <button 
                onClick={() => setActiveTab('admin')}
                className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold hover:bg-emerald-500/20"
              >
                <Shield className="w-3.5 h-3.5" />
                <span>Admin</span>
              </button>
            )}

            {/* User Avatar & Logout */}
            <div className="flex items-center gap-3 pl-2 border-l border-slate-800">
              <div className="w-9 h-9 rounded-full bg-slate-800 border border-cyan-500/40 p-0.5 overflow-hidden">
                <img 
                  src={currentUser.avatar_url || 'https://api.dicebear.com/7.x/bottts/svg?seed=Nexus'} 
                  alt="Avatar" 
                  className="w-full h-full object-cover rounded-full"
                />
              </div>
              <div className="hidden lg:block text-left text-xs">
                <div className="font-semibold text-slate-200">{currentUser.full_name || 'Alex Morgan'}</div>
                <div className="text-[10px] text-slate-400">{currentUser.email}</div>
              </div>
              <button 
                onClick={onLogout}
                title="Sign Out"
                className="p-2 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800/80 transition-colors"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </>
        ) : (
          <button 
            onClick={onOpenAuth}
            className="gradient-btn text-xs px-4 py-2"
          >
            <User className="w-4 h-4" />
            <span>Sign In / Register</span>
          </button>
        )}
      </div>
    </header>
  );
}
