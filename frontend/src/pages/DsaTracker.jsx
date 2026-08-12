import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { Target, CheckCircle2, Clock, AlertTriangle, BookOpen, Search, Filter, Edit3, Save } from 'lucide-react';

export default function DsaTracker() {
  const [trackerList, setTrackerList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [editingProblemId, setEditingProblemId] = useState(null);
  const [notes, setNotes] = useState('');

  useEffect(() => {
    loadDsaTracker();
  }, []);

  const loadDsaTracker = async () => {
    try {
      setLoading(true);
      const data = await api.getDsaTracker();
      setTrackerList(data);
    } catch (err) {
      console.error('Failed to load DSA tracker:', err);
      // Fallback mock data
      setTrackerList([
        { problem_id: 1, title: 'Two Sum', difficulty: 'Easy', category: 'Arrays', status: 'Mastered', notes: 'Used Hash Map for O(N) time and O(N) space complexity.', last_reviewed_at: new Date().toISOString() },
        { problem_id: 2, title: 'LRU Cache Design', difficulty: 'Hard', category: 'System Design', status: 'Needs Revision', notes: 'Doubly Linked List + HashMap key lookups.', last_reviewed_at: new Date().toISOString() },
        { problem_id: 3, title: 'Valid Parentheses', difficulty: 'Easy', category: 'Strings', status: 'Attempted', notes: 'Stack data structure pattern.', last_reviewed_at: new Date().toISOString() },
        { problem_id: 4, title: 'Lowest Common Ancestor in Binary Tree', difficulty: 'Medium', category: 'Trees', status: 'Unsolved', notes: '', last_reviewed_at: new Date().toISOString() }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (problemId, newStatus) => {
    const targetItem = trackerList.find((p) => p.problem_id === problemId);
    const updatedNotes = targetItem ? targetItem.notes : '';

    try {
      const updated = await api.updateDsaStatus({
        problem_id: problemId,
        status: newStatus,
        notes: updatedNotes
      });

      setTrackerList((prev) =>
        prev.map((item) => (item.problem_id === problemId ? { ...item, status: newStatus } : item))
      );
    } catch (err) {
      console.error('Update status error:', err);
      setTrackerList((prev) =>
        prev.map((item) => (item.problem_id === problemId ? { ...item, status: newStatus } : item))
      );
    }
  };

  const handleSaveNotes = async (problemId) => {
    const targetItem = trackerList.find((p) => p.problem_id === problemId);
    const status = targetItem ? targetItem.status : 'Attempted';

    try {
      await api.updateDsaStatus({
        problem_id: problemId,
        status,
        notes
      });

      setTrackerList((prev) =>
        prev.map((item) => (item.problem_id === problemId ? { ...item, notes } : item))
      );
      setEditingProblemId(null);
    } catch (err) {
      console.error('Save notes error:', err);
      setEditingProblemId(null);
    }
  };

  const categories = ['All', 'Arrays', 'Strings', 'Trees', 'Graphs', 'DP', 'System Design'];

  const filteredList = trackerList.filter((item) => {
    const matchesCategory = categoryFilter === 'All' || item.category === categoryFilter;
    const matchesSearch = item.title.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white flex items-center gap-2">
            <Target className="w-6 h-6 text-cyan-400" />
            <span>DSA Problem Matrix & Spaced Repetition Tracker</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Organize algorithms by topic, track revision schedule, and record personal intuition notes.
          </p>
        </div>

        {/* Search Input */}
        <div className="relative shrink-0 w-full md:w-64">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search problems..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500"
          />
        </div>
      </div>

      {/* Category Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setCategoryFilter(cat)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
              categoryFilter === cat
                ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20'
                : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Main Problems Table */}
      <div className="glass-card overflow-hidden border-slate-800">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950/80 text-slate-400 uppercase font-bold text-[10px] tracking-wider border-b border-slate-800">
              <tr>
                <th className="px-6 py-4">Problem Title</th>
                <th className="px-6 py-4">Category</th>
                <th className="px-6 py-4">Difficulty</th>
                <th className="px-6 py-4">Mastery Status</th>
                <th className="px-6 py-4">Intuition Notes</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-800/60 font-medium text-slate-300">
              {filteredList.map((item) => (
                <tr key={item.problem_id} className="hover:bg-slate-900/50 transition-colors">
                  <td className="px-6 py-4 font-bold text-slate-100">{item.title}</td>
                  <td className="px-6 py-4">
                    <span className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 font-mono text-[11px]">
                      {item.category}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={
                      item.difficulty === 'Easy' ? 'badge-easy' :
                      item.difficulty === 'Hard' ? 'badge-hard' : 'badge-medium'
                    }>
                      {item.difficulty}
                    </span>
                  </td>

                  {/* Status Dropdown */}
                  <td className="px-6 py-4">
                    <select
                      value={item.status}
                      onChange={(e) => handleStatusChange(item.problem_id, e.target.value)}
                      className={`text-xs px-2.5 py-1.5 rounded-lg border font-semibold focus:outline-none ${
                        item.status === 'Mastered' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' :
                        item.status === 'Needs Revision' ? 'bg-amber-500/10 text-amber-400 border-amber-500/30' :
                        item.status === 'Attempted' ? 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30' :
                        'bg-slate-900 text-slate-400 border-slate-800'
                      }`}
                    >
                      <option value="Unsolved">Unsolved</option>
                      <option value="Attempted">Attempted</option>
                      <option value="Mastered">Mastered</option>
                      <option value="Needs Revision">Needs Revision</option>
                    </select>
                  </td>

                  {/* Notes Inline View / Edit */}
                  <td className="px-6 py-4 max-w-xs">
                    {editingProblemId === item.problem_id ? (
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={notes}
                          onChange={(e) => setNotes(e.target.value)}
                          className="w-full bg-slate-950 border border-cyan-500/50 rounded-lg px-2.5 py-1 text-xs text-slate-200 focus:outline-none"
                        />
                        <button
                          onClick={() => handleSaveNotes(item.problem_id)}
                          className="p-1 rounded-md bg-cyan-500 text-slate-950 font-bold"
                        >
                          <Save className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between text-slate-400 text-xs">
                        <span className="truncate max-w-[200px]">
                          {item.notes || <em className="text-slate-600">No notes added</em>}
                        </span>
                        <button
                          onClick={() => {
                            setEditingProblemId(item.problem_id);
                            setNotes(item.notes || '');
                          }}
                          className="p-1 text-slate-500 hover:text-cyan-400"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </td>

                  <td className="px-6 py-4 text-right">
                    <span className="text-[11px] text-slate-500">
                      Reviewed: {new Date(item.last_reviewed_at).toLocaleDateString()}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
