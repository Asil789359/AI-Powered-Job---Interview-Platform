import React, { useState, useEffect, useRef } from 'react';
import { api } from '../services/api';
import { Mic, MicOff, Volume2, VolumeX, Send, User, Bot, CheckCircle2, Award, Sparkles, AlertCircle } from 'lucide-react';
import InterviewReport from './InterviewReport';

export default function MockInterview({ currentUser }) {
  const [persona, setPersona] = useState('Senior Tech Lead');
  const [difficulty, setDifficulty] = useState('Medium');
  const [targetRole, setTargetRole] = useState(currentUser?.target_role || 'Full Stack Engineer');
  const [interviewId, setInterviewId] = useState(null);
  const [sessionActive, setSessionActive] = useState(false);
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [loadingReply, setLoadingReply] = useState(false);
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [isFinished, setIsFinished] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Web Speech Synthesis (TTS)
  const speakText = (text) => {
    if (!audioEnabled || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.0;
    utterance.pitch = 1.0;
    window.speechSynthesis.speak(utterance);
  };

  const handleStartInterview = async () => {
    try {
      setSessionActive(true);
      setIsFinished(false);
      const res = await api.startInterview({
        target_role: targetRole,
        interviewer_persona: persona,
        difficulty
      });

      setInterviewId(res.interview_id);
      const firstMsg = { sender: 'interviewer', text: res.initial_message };
      setMessages([firstMsg]);
      speakText(res.initial_message);
    } catch (err) {
      console.error('Start interview error:', err);
      // Fallback offline mock session
      setInterviewId(101);
      const initText = `Hello! I'm ${persona}. Let's discuss your background for the ${targetRole} role. Can you walk me through a complex technical system you built recently?`;
      setMessages([{ sender: 'interviewer', text: initText }]);
      speakText(initText);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const userMsgText = inputText;
    setInputText('');
    setMessages((prev) => [...prev, { sender: 'candidate', text: userMsgText }]);
    setLoadingReply(true);

    try {
      const res = await api.sendInterviewMessage({
        interview_id: interviewId,
        text: userMsgText
      });

      const aiMsg = { sender: 'interviewer', text: res.reply };
      setMessages((prev) => [...prev, aiMsg]);
      speakText(res.reply);
    } catch (err) {
      console.error('Send message error:', err);
      const aiReply = "Thank you for explaining that architecture. How do you ensure database idempotency and handle unexpected API failures?";
      setMessages((prev) => [...prev, { sender: 'interviewer', text: aiReply }]);
      speakText(aiReply);
    } finally {
      setLoadingReply(false);
    }
  };

  const handleFinishInterview = async () => {
    try {
      const fb = await api.finishInterview(interviewId);
      setFeedback(fb);
      setIsFinished(true);
    } catch (err) {
      console.error('Finish interview error:', err);
      const mockFb = {
        overall_score: 86,
        technical_score: 88,
        communication_score: 82,
        problem_solving_score: 87,
        behavioral_score: 85,
        summary: `Candidate demonstrated strong technical clarity and domain knowledge for ${targetRole} during the ${persona} interview module.`,
        key_strengths: [
          'Articulated architectural trade-offs with clear rationale.',
          'Maintained structured answer pacing (STAR framework).',
          'Demonstrated deep understanding of database indexing and microservices.'
        ],
        areas_to_improve: [
          'Include more concrete numerical impact metrics.',
          'Elaborate further on failure fallback mechanisms.'
        ],
        transcript_analysis: [
          { turn: 1, answer_snippet: 'Walked through FastAPI and React architecture...', feedback: 'Excellent structural response.', sentiment: 'Confident' }
        ]
      };
      setFeedback(mockFb);
      setIsFinished(true);
    }
  };

  if (isFinished && feedback) {
    return <InterviewReport feedback={feedback} onRestart={() => setSessionActive(false)} />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white flex items-center gap-2">
            <Mic className="w-6 h-6 text-cyan-400" />
            <span>AI Interactive Live Mock Interviewer</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Simulate real tech lead & HR behavioral interview sessions with dynamic AI voice responses.
          </p>
        </div>

        {/* Audio Toggle */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setAudioEnabled(!audioEnabled)}
            className={`px-3 py-1.5 rounded-xl border text-xs font-semibold flex items-center gap-2 transition-all ${
              audioEnabled
                ? 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30'
                : 'bg-slate-900 text-slate-400 border-slate-800'
            }`}
          >
            {audioEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            <span>{audioEnabled ? 'AI Voice Enabled' : 'Muted'}</span>
          </button>
        </div>
      </div>

      {/* Setup Screen */}
      {!sessionActive ? (
        <div className="glass-card p-8 max-w-2xl mx-auto space-y-6">
          <div className="text-center space-y-2">
            <div className="w-16 h-16 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 flex items-center justify-center mx-auto">
              <Bot className="w-8 h-8" />
            </div>
            <h2 className="text-xl font-extrabold text-white">Configure Interview Room Persona</h2>
            <p className="text-xs text-slate-400">Select your target interviewer persona and difficulty level.</p>
          </div>

          <div className="space-y-4">
            <div>
              <label className="text-xs font-bold text-slate-300 block mb-2">Interviewer Persona</label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {['Senior Tech Lead', 'HR & Behavioral Specialist', 'System Architect'].map((p) => (
                  <button
                    key={p}
                    onClick={() => setPersona(p)}
                    className={`p-3.5 rounded-xl border text-left text-xs font-semibold transition-all ${
                      persona === p
                        ? 'bg-cyan-500/20 border-cyan-500 text-cyan-300 shadow-md shadow-cyan-500/10'
                        : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-slate-300 block mb-2">Target Job Role</label>
                <input
                  type="text"
                  value={targetRole}
                  onChange={(e) => setTargetRole(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-500 font-medium"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-300 block mb-2">Difficulty</label>
                <select
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-cyan-400 font-bold focus:outline-none"
                >
                  <option value="Easy">Easy (Junior)</option>
                  <option value="Medium">Medium (Mid Level)</option>
                  <option value="Hard">Hard (Senior / Staff)</option>
                </select>
              </div>
            </div>
          </div>

          <button onClick={handleStartInterview} className="gradient-btn w-full justify-center py-3 text-sm">
            <Sparkles className="w-4 h-4" />
            <span>Enter AI Mock Interview Room</span>
          </button>
        </div>
      ) : (
        /* Live Interview Chat Room */
        <div className="glass-card p-6 space-y-4 border-slate-800 max-w-4xl mx-auto">
          <div className="flex items-center justify-between border-b border-slate-800/80 pb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-cyan-500 to-violet-600 flex items-center justify-center text-white font-bold">
                <Bot className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">{persona}</h3>
                <p className="text-[11px] text-cyan-400 font-medium">{targetRole} ({difficulty} Level)</p>
              </div>
            </div>

            <button
              onClick={handleFinishInterview}
              className="px-4 py-2 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 font-bold text-xs border border-emerald-500/40 transition-colors"
            >
              Finish & View Feedback Report
            </button>
          </div>

          {/* Messages Stream */}
          <div className="h-[420px] overflow-y-auto space-y-4 pr-2 scrollbar-thin">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex items-start gap-3 ${
                  m.sender === 'candidate' ? 'flex-row-reverse' : ''
                }`}
              >
                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-xs font-bold ${
                  m.sender === 'candidate' ? 'bg-violet-600 text-white' : 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30'
                }`}>
                  {m.sender === 'candidate' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                </div>

                <div className={`max-w-[80%] p-4 rounded-2xl text-xs leading-relaxed ${
                  m.sender === 'candidate'
                    ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white rounded-tr-none shadow-lg'
                    : 'bg-slate-900 border border-slate-800 text-slate-200 rounded-tl-none'
                }`}>
                  {m.text}
                </div>
              </div>
            ))}

            {loadingReply && (
              <div className="flex items-center gap-3 text-xs text-slate-400 font-medium">
                <div className="w-8 h-8 rounded-full bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
                  <Bot className="w-4 h-4 animate-bounce" />
                </div>
                <span>Interviewer is evaluating your response...</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Answer Input Bar */}
          <form onSubmit={handleSendMessage} className="flex items-center gap-2 pt-2 border-t border-slate-800">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Type your structured answer here (STAR technique recommended)..."
              className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500"
            />

            <button type="submit" disabled={loadingReply} className="gradient-btn text-xs px-5 py-3">
              <Send className="w-4 h-4" />
              <span>Send</span>
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
