import { useState } from 'react';
import AuthPage from './pages/AuthPage';
import Dashboard from './pages/Dashboard';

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

  if (!session) {
    return <AuthPage onAuthSuccess={handleAuthSuccess} />;
  }

  return <Dashboard session={session} onLogout={handleLogout} />;
}