import React from 'react';
import { Award, CheckCircle2, AlertCircle, RotateCcw, TrendingUp, Sparkles, MessageSquare } from 'lucide-react';

export default function InterviewReport({ feedback, onRestart }) {
  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header Banner */}
      <div className="glass-card p-6 md:p-8 border-cyan-500/30 bg-gradient-to-r from-slate-900 via-slate-900/90 to-cyan-950/40 relative overflow-hidden">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 relative z-10">
          <div className="space-y-2 text-center md:text-left">
            <span className="text-xs font-bold text-cyan-400 uppercase tracking-wider flex items-center gap-1.5 justify-center md:justify-start">
              <Sparkles className="w-4 h-4" /> AI Interview Evaluation Report
            </span>
            <h1 className="text-2xl md:text-3xl font-extrabold text-white">Overall Score: {feedback.overall_score}/100</h1>
            <p className="text-xs text-slate-300 max-w-xl leading-relaxed">{feedback.summary}</p>
          </div>

          <button onClick={onRestart} className="gradient-btn text-xs px-5 py-2.5 shrink-0">
            <RotateCcw className="w-4 h-4" />
            <span>Start Another Interview</span>
          </button>
        </div>
      </div>

      {/* Score Grid Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-card p-4 text-center space-y-1">
          <span className="text-[11px] font-bold text-slate-400 uppercase">Technical Accuracy</span>
          <div className="text-2xl font-extrabold text-cyan-400">{feedback.technical_score}%</div>
        </div>

        <div className="glass-card p-4 text-center space-y-1">
          <span className="text-[11px] font-bold text-slate-400 uppercase">Communication Clarity</span>
          <div className="text-2xl font-extrabold text-violet-400">{feedback.communication_score}%</div>
        </div>

        <div className="glass-card p-4 text-center space-y-1">
          <span className="text-[11px] font-bold text-slate-400 uppercase">Problem Solving Depth</span>
          <div className="text-2xl font-extrabold text-emerald-400">{feedback.problem_solving_score}%</div>
        </div>

        <div className="glass-card p-4 text-center space-y-1">
          <span className="text-[11px] font-bold text-slate-400 uppercase">Behavioral Fit</span>
          <div className="text-2xl font-extrabold text-amber-400">{feedback.behavioral_score}%</div>
        </div>
      </div>

      {/* Key Strengths & Areas to Improve */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="glass-card p-6 space-y-4">
          <h3 className="text-sm font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" /> Key Strengths Observed
          </h3>

          <ul className="space-y-2.5 text-xs text-slate-300">
            {feedback.key_strengths?.map((s, idx) => (
              <li key={idx} className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-900/60 border border-slate-800">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-1.5 shrink-0"></span>
                <span>{s}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="glass-card p-6 space-y-4">
          <h3 className="text-sm font-bold text-amber-400 uppercase tracking-wider flex items-center gap-2">
            <AlertCircle className="w-4 h-4" /> Actionable Recommendations
          </h3>

          <ul className="space-y-2.5 text-xs text-slate-300">
            {feedback.areas_to_improve?.map((a, idx) => (
              <li key={idx} className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-900/60 border border-slate-800">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400 mt-1.5 shrink-0"></span>
                <span>{a}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Transcript Turn Analysis */}
      {feedback.transcript_analysis && feedback.transcript_analysis.length > 0 && (
        <div className="glass-card p-6 space-y-4">
          <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-cyan-400" /> Transcript Pacing & Sentiment Feedback
          </h3>

          <div className="space-y-3">
            {feedback.transcript_analysis.map((t, idx) => (
              <div key={idx} className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 text-xs space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-cyan-400">Response Turn #{t.turn}</span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-violet-500/20 text-violet-300 border border-violet-500/30 font-semibold">
                    Sentiment: {t.sentiment}
                  </span>
                </div>
                <p className="text-slate-300 italic font-mono">"{t.answer_snippet}"</p>
                <div className="text-slate-400 pt-1 border-t border-slate-800/80">
                  <span className="font-semibold text-slate-200">AI Feedback:</span> {t.feedback}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
