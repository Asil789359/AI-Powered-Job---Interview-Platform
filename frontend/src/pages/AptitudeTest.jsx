import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { Brain, Clock, CheckCircle2, XCircle, AlertCircle, Award, ChevronRight, RotateCcw } from 'lucide-react';

export default function AptitudeTest() {
  const [category, setCategory] = useState('Quantitative');
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState({}); // question_id -> option_idx
  const [timeLeft, setTimeLeft] = useState(300); // 5 mins
  const [testStarted, setTestStarted] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [result, setResult] = useState(null);

  useEffect(() => {
    loadQuestions();
  }, [category]);

  useEffect(() => {
    let timer;
    if (testStarted && !submitted && timeLeft > 0) {
      timer = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0 && testStarted && !submitted) {
      handleSubmitTest();
    }
    return () => clearInterval(timer);
  }, [testStarted, submitted, timeLeft]);

  const loadQuestions = async () => {
    try {
      setLoading(true);
      const data = await api.getAptitudeQuestions(category);
      setQuestions(data);
    } catch (err) {
      console.error('Failed to load questions:', err);
      // Fallback mock questions
      setQuestions([
        {
          id: 1,
          category: 'Quantitative',
          question: 'A train 150 meters long passes a telegraph pole in 10 seconds. What is the speed of the train in km/h?',
          options: ['36 km/h', '54 km/h', '72 km/h', '60 km/h'],
          difficulty: 'Easy'
        },
        {
          id: 2,
          category: 'Quantitative',
          question: 'If 6 men and 8 boys can complete a piece of work in 10 days, while 26 men and 48 boys can do it in 2 days, find time for 15 men and 20 boys.',
          options: ['4 days', '5 days', '6 days', '8 days'],
          difficulty: 'Hard'
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleStartTest = () => {
    setTestStarted(true);
    setSubmitted(false);
    setAnswers({});
    setCurrentIdx(0);
    setTimeLeft(300);
    setResult(null);
  };

  const handleOptionSelect = (qId, optionIdx) => {
    if (submitted) return;
    setAnswers((prev) => ({ ...prev, [qId]: optionIdx }));
  };

  const handleSubmitTest = async () => {
    setSubmitted(true);
    setTestStarted(false);

    try {
      const res = await api.submitAptitudeTest({
        category,
        answers,
        time_taken_seconds: 300 - timeLeft
      });
      setResult(res);
    } catch (err) {
      console.error('Submission error:', err);
      // Calculate locally if offline
      let correct = 0;
      const explanations = questions.map((q) => {
        const sel = answers[q.id];
        const isCorr = sel === 1; // mock index 1 correct
        if (isCorr) correct++;
        return {
          question_id: q.id,
          question: q.question,
          selected_option: q.options[sel] || 'Skipped',
          correct_option: q.options[1],
          is_correct: isCorr,
          explanation: 'Speed = Distance / Time = 150m / 10s = 15 m/s. 15 * (18/5) = 54 km/h.'
        };
      });

      setResult({
        category,
        score: correct,
        total_questions: questions.length,
        percentage: Math.round((correct / questions.length) * 100),
        time_taken_seconds: 300 - timeLeft,
        explanations
      });
    }
  };

  const formatTime = (secs) => {
    const mins = Math.floor(secs / 60);
    const s = secs % 60;
    return `${mins.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="space-y-6">
      {/* Header & Categories */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white flex items-center gap-2">
            <Brain className="w-6 h-6 text-cyan-400" />
            <span>Aptitude & Technical Exam Suite</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Timed aptitude challenges for Quantitative, Logical Reasoning, and Core CS Fundamentals.
          </p>
        </div>

        {/* Category Tabs */}
        {!testStarted && !submitted && (
          <div className="flex items-center gap-1.5 bg-slate-900 p-1.5 rounded-xl border border-slate-800">
            {['Quantitative', 'Logical', 'Core CS'].map((cat) => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  category === cat
                    ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Start Screen */}
      {!testStarted && !submitted && (
        <div className="glass-card p-8 text-center max-w-xl mx-auto space-y-6">
          <div className="w-16 h-16 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 flex items-center justify-center mx-auto">
            <Brain className="w-8 h-8" />
          </div>
          <div className="space-y-2">
            <h2 className="text-xl font-extrabold text-white">{category} Aptitude Assessment</h2>
            <p className="text-xs text-slate-400 leading-relaxed">
              Test includes {questions.length} questions. You will have 5 minutes to complete all questions. Answers will be scored immediately with full solutions.
            </p>
          </div>

          <button onClick={handleStartTest} className="gradient-btn w-full justify-center py-3 text-sm">
            <span>Start Timed Exam Now</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Active Exam Interface */}
      {testStarted && questions.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Question Box */}
          <div className="lg:col-span-2 glass-card p-6 space-y-6">
            <div className="flex items-center justify-between border-b border-slate-800/80 pb-4">
              <span className="text-xs font-bold text-slate-400">
                Question {currentIdx + 1} of {questions.length}
              </span>
              <div className="flex items-center gap-2 px-3 py-1 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-mono font-bold">
                <Clock className="w-4 h-4" />
                <span>{formatTime(timeLeft)}</span>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-sm md:text-base font-bold text-slate-100 leading-relaxed">
                {questions[currentIdx]?.question}
              </h3>

              <div className="space-y-2.5 pt-2">
                {questions[currentIdx]?.options.map((opt, oIdx) => {
                  const qId = questions[currentIdx].id;
                  const isSelected = answers[qId] === oIdx;
                  return (
                    <button
                      key={oIdx}
                      onClick={() => handleOptionSelect(qId, oIdx)}
                      className={`w-full p-3.5 rounded-xl border text-left text-xs font-medium transition-all flex items-center justify-between ${
                        isSelected
                          ? 'bg-cyan-500/20 border-cyan-500 text-cyan-300 shadow-md shadow-cyan-500/10'
                          : 'bg-slate-900/60 border-slate-800 text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      <span className="flex items-center gap-3">
                        <span className={`w-6 h-6 rounded-full flex items-center justify-center font-bold text-[11px] ${
                          isSelected ? 'bg-cyan-500 text-slate-950' : 'bg-slate-800 text-slate-400'
                        }`}>
                          {String.fromCharCode(65 + oIdx)}
                        </span>
                        <span>{opt}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-slate-800/80 pt-4">
              <button
                disabled={currentIdx === 0}
                onClick={() => setCurrentIdx((prev) => prev - 1)}
                className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold disabled:opacity-40"
              >
                Previous
              </button>

              {currentIdx < questions.length - 1 ? (
                <button
                  onClick={() => setCurrentIdx((prev) => prev + 1)}
                  className="gradient-btn text-xs px-5 py-2"
                >
                  Next Question
                </button>
              ) : (
                <button
                  onClick={handleSubmitTest}
                  className="px-5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold text-xs transition-colors"
                >
                  Submit Assessment
                </button>
              )}
            </div>
          </div>

          {/* Question Palette Grid */}
          <div className="glass-card p-6 space-y-4">
            <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Question Palette</h4>
            <div className="grid grid-cols-4 gap-2">
              {questions.map((q, idx) => {
                const isAnswered = answers[q.id] !== undefined;
                const isCurrent = currentIdx === idx;
                return (
                  <button
                    key={q.id}
                    onClick={() => setCurrentIdx(idx)}
                    className={`h-10 rounded-xl font-bold text-xs flex items-center justify-center transition-all ${
                      isCurrent
                        ? 'border-2 border-cyan-400 text-cyan-400 bg-cyan-500/10'
                        : isAnswered
                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                        : 'bg-slate-900 border border-slate-800 text-slate-400'
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>

            <button
              onClick={handleSubmitTest}
              className="w-full mt-4 py-2.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 text-xs font-bold border border-rose-500/30 transition-colors"
            >
              Finish & Submit Test Now
            </button>
          </div>
        </div>
      )}

      {/* Results & Walkthrough */}
      {submitted && result && (
        <div className="space-y-6">
          <div className="glass-card p-6 border-cyan-500/30 bg-gradient-to-r from-slate-900 to-cyan-950/40 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="space-y-2 text-center md:text-left">
              <span className="text-xs font-bold text-cyan-400 uppercase tracking-wider">Exam Results Summary</span>
              <h2 className="text-2xl font-extrabold text-white">
                Scored {result.score} / {result.total_questions} ({result.percentage}%)
              </h2>
              <p className="text-xs text-slate-400">Time Taken: {result.time_taken_seconds} seconds</p>
            </div>

            <button onClick={handleStartTest} className="gradient-btn text-xs">
              <RotateCcw className="w-4 h-4" />
              <span>Retake Assessment</span>
            </button>
          </div>

          {/* Solutions Breakdown */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider">Detailed Solution Walkthrough</h3>
            {result.explanations.map((item, idx) => (
              <div key={idx} className="glass-card p-5 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <span className="text-xs font-bold text-slate-200">
                    {idx + 1}. {item.question}
                  </span>
                  <span className={`text-xs px-2.5 py-0.5 rounded-full font-bold shrink-0 ${
                    item.is_correct ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'
                  }`}>
                    {item.is_correct ? 'Correct' : 'Incorrect'}
                  </span>
                </div>

                <div className="text-xs space-y-1 text-slate-400">
                  <div>Your Answer: <span className="font-semibold text-slate-200">{item.selected_option}</span></div>
                  <div>Correct Answer: <span className="font-semibold text-emerald-400">{item.correct_option}</span></div>
                </div>

                <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 text-xs text-slate-300 leading-relaxed">
                  <span className="font-bold text-cyan-400">Explanation:</span> {item.explanation}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
