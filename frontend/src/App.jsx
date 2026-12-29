
import { useState } from 'react';
import AuthPage from './pages/AuthPage';
import Dashboard from './pages/Dashboard';
import RagChatBot from './pages/components/RagChatBot';
import VoiceCallButton from './pages/components/VoiceCallButton';
import './App.css';

export default function App() {
  const [session, setSession] = useState(() => {
    const saved = localStorage.getItem('smartbank_session');
    return saved ? JSON.parse(saved) : null;
  });

  function handleAuthSuccess(data) {
    localStorage.setItem('smartbank_session', JSON.stringify(data));
    setSession(data);
  }

  function handleLogout() {
    localStorage.removeItem('smartbank_session');
    setSession(null);
  }

  function handleUserUpdate(updatedUser) {
    const nextSession = { ...session, user: { ...session.user, ...updatedUser } };
    localStorage.setItem('smartbank_session', JSON.stringify(nextSession));
    setSession(nextSession);
  }

  if (!session) {
    return <AuthPage onAuthSuccess={handleAuthSuccess} />;
  }

  return (
    <>

      <Dashboard
        session={session}
        onLogout={handleLogout}
        onUserUpdate={handleUserUpdate}
      />
      <div className='bot-container'>
        <RagChatBot />
        <VoiceCallButton userName={session.user.name} />
      </div>
    </>
  );
}
