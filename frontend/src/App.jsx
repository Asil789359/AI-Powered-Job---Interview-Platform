import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import AuthModal from './components/AuthModal';
import Dashboard from './pages/Dashboard';
import ResumeAnalyzer from './pages/ResumeAnalyzer';
import AptitudeTest from './pages/AptitudeTest';
import CodingChallenges from './pages/CodingChallenges';
import DsaTracker from './pages/DsaTracker';
import MockInterview from './pages/MockInterview';
import Leaderboard from './pages/Leaderboard';
import AdminPanel from './pages/AdminPanel';
import { api, getCurrentUserLocal, removeAuthToken } from './services/api';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [currentUser, setCurrentUser] = useState(getCurrentUserLocal());
  const [isAuthOpen, setIsAuthOpen] = useState(false);

  useEffect(() => {
    // Attempt session verification if token present
    const verifySession = async () => {
      try {
        const me = await api.getMe();
        setCurrentUser(me);
      } catch (err) {
        console.log('No active authenticated session.');
      }
    };
    verifySession();
  }, []);

  const handleLogout = () => {
    removeAuthToken();
    localStorage.removeItem('careernexus_user');
    setCurrentUser(null);
    setActiveTab('dashboard');
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100 font-sans">
      {/* Top Header Navbar */}
      <Navbar
        currentUser={currentUser}
        onOpenAuth={() => setIsAuthOpen(true)}
        onLogout={handleLogout}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />

      {/* Main Layout Container */}
      <div className="flex-1 flex">
        {/* Navigation Sidebar */}
        <Sidebar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          currentUser={currentUser}
        />

        {/* Dynamic Page Content View */}
        <main className="flex-1 p-6 md:p-8 overflow-y-auto max-w-7xl">
          {activeTab === 'dashboard' && <Dashboard setActiveTab={setActiveTab} />}
          {activeTab === 'resume' && <ResumeAnalyzer />}
          {activeTab === 'aptitude' && <AptitudeTest />}
          {activeTab === 'coding' && <CodingChallenges />}
          {activeTab === 'dsa' && <DsaTracker />}
          {activeTab === 'interview' && <MockInterview currentUser={currentUser} />}
          {activeTab === 'leaderboard' && <Leaderboard />}
          {activeTab === 'admin' && <AdminPanel />}
        </main>
      </div>

      {/* Auth Modal */}
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onAuthSuccess={(user) => {
          setCurrentUser(user);
          setIsAuthOpen(false);
        }}
      />
    </div>
  );
}
