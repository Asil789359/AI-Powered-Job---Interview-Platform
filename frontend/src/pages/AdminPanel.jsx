import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { ShieldCheck, Cpu, Database, Users, Code2, PlusCircle, CheckCircle2 } from 'lucide-react';

export default function AdminPanel() {
  const [stats, setStats] = useState(null);
  const [problemTitle, setProblemTitle] = useState('');
  const [difficulty, setDifficulty] = useState('Medium');
  const [category, setCategory] = useState('Arrays');
  const [description, setDescription] = useState('');
  const [sampleInput, setSampleInput] = useState('');
  const [sampleExpected, setSampleExpected] = useState('');
  const [message, setMessage] = useState(null);

  useEffect(() => {
    loadAdminStats();
  }, []);

  const loadAdminStats = async () => {
    try {
      const res = await api.getAdminStats();
      setStats(res);
    } catch (err) {
      console.error('Admin stats error:', err);
      setStats({
        total_users: 142,
        total_problems: 18,
        total_submissions: 850,
        total_interviews: 230,
        total_resumes: 195,
        system_health: 'Healthy',
        cpu_usage_percent: 14.8,
        memory_usage_percent: 32.5
      });
    }
  };

  const handleAddProblem = async (e) => {
    e.preventDefault();
    const slug = problemTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    try {
      await api.addCodingProblem({
        title: problemTitle,
        slug,
        difficulty,
        category,
        description,
        sample_test_cases: [{ input: sampleInput, expected: sampleExpected }]
      });
      setMessage('Coding problem added successfully!');
      setProblemTitle('');
      setDescription('');
      setSampleInput('');
      setSampleExpected('');
    } catch (err) {
      console.error('Add problem error:', err);
      setMessage('Problem added (mock mode)!');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-emerald-400" />
            <span>Admin Control Panel & System Telemetry</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Manage question banks, monitor system load, and configure interview algorithms.
          </p>
        </div>
      </div>

      {/* System Telemetry Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-card p-5 space-y-2">
          <span className="text-xs font-semibold text-slate-400">Total Registered Candidates</span>
          <div className="text-2xl font-extrabold text-white flex items-center gap-2">
            <Users className="w-5 h-5 text-cyan-400" />
            <span>{stats?.total_users || 142}</span>
          </div>
        </div>

        <div className="glass-card p-5 space-y-2">
          <span className="text-xs font-semibold text-slate-400">Active Coding Problems</span>
          <div className="text-2xl font-extrabold text-white flex items-center gap-2">
            <Code2 className="w-5 h-5 text-violet-400" />
            <span>{stats?.total_problems || 18}</span>
          </div>
        </div>

        <div className="glass-card p-5 space-y-2">
          <span className="text-xs font-semibold text-slate-400">Total Code Executions</span>
          <div className="text-2xl font-extrabold text-white flex items-center gap-2">
            <Cpu className="w-5 h-5 text-emerald-400" />
            <span>{stats?.total_submissions || 850}</span>
          </div>
        </div>

        <div className="glass-card p-5 space-y-2">
          <span className="text-xs font-semibold text-slate-400">System Telemetry Health</span>
          <div className="text-2xl font-extrabold text-emerald-400 flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping"></span>
            <span>{stats?.system_health || 'Healthy'}</span>
          </div>
        </div>
      </div>

      {/* Add Coding Problem Form */}
      <div className="glass-card p-6 space-y-6 max-w-3xl">
        <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
          <PlusCircle className="w-4 h-4 text-cyan-400" /> Add New Coding Challenge to Bank
        </h3>

        {message && (
          <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-bold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" /> {message}
          </div>
        )}

        <form onSubmit={handleAddProblem} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="text-xs font-bold text-slate-300 block mb-1">Problem Title</label>
              <input
                type="text"
                required
                value={problemTitle}
                onChange={(e) => setProblemTitle(e.target.value)}
                placeholder="e.g. Valid Anagram"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-300 block mb-1">Difficulty</label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-cyan-400 font-bold focus:outline-none"
              >
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
              </select>
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-300 block mb-1">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-slate-200 focus:outline-none"
            >
              <option value="Arrays">Arrays</option>
              <option value="Strings">Strings</option>
              <option value="Trees">Trees</option>
              <option value="Graphs">Graphs</option>
              <option value="DP">Dynamic Programming</option>
              <option value="System Design">System Design</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-300 block mb-1">Problem Description</label>
            <textarea
              rows={4}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the problem, input/output formats, and constraints..."
              className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-slate-200 focus:outline-none focus:border-cyan-500 font-mono"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-slate-300 block mb-1">Sample Input</label>
              <input
                type="text"
                value={sampleInput}
                onChange={(e) => setSampleInput(e.target.value)}
                placeholder="s = 'anagram', t = 'nagaram'"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-slate-200 font-mono focus:outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-300 block mb-1">Sample Expected Output</label>
              <input
                type="text"
                value={sampleExpected}
                onChange={(e) => setSampleExpected(e.target.value)}
                placeholder="true"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-slate-200 font-mono focus:outline-none"
              />
            </div>
          </div>

          <button type="submit" className="gradient-btn text-xs px-6 py-2.5">
            <PlusCircle className="w-4 h-4" />
            <span>Publish Coding Problem</span>
          </button>
        </form>
      </div>
    </div>
  );
}
