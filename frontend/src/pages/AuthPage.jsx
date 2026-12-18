import { useState } from 'react';
import './AuthPage.css';

const API_URL = import.meta.env.VITE_API_URL;

export default function AuthPage({ onAuthSuccess }) {
    const [isSignup, setIsSignup] = useState(false);
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    async function sendRequest(path, body) {
        setError('');
        setLoading(true);
        try {
            const res = await fetch(`${API_URL}${path}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body),
            });
            const data = await res.json();
            if (!res.ok) return setError(data.error || 'Something went wrong');
            onAuthSuccess(data);
        } catch {
            setError('Cannot connect to server');
        } finally {
            setLoading(false);
        }
    }

    function handleSubmit(e) {
        e.preventDefault();
        if (isSignup) {
            sendRequest('/api/auth/signup', { name, email, password });
        } else {
            sendRequest('/api/auth/login', { email, password });
        }
    }

    function handleDemo() {
        sendRequest('/api/auth/login', {
            email: 'alice@test.com',
            password: 'password123',
        });
    }

    return (
        <div className="auth-page">
            <div className="auth-card">
                <div className="auth-logo">
                    <svg width="36" height="36" viewBox="0 0 100 100" fill="none">
                        <path d="M46 18 L18 28 V52 C18 70 31 82 46 88 C61 82 74 70 74 52 V28 L46 18 Z" stroke="#0A1628" strokeWidth="7" strokeLinejoin="round" fill="#fff" />
                        <path d="M30 43 H52 V35 L64 46 L52 57 V49 H30 V43 Z" fill="#00C278" />
                        <path d="M62 63 H40 V71 L28 60 L40 49 V57 H62 V63 Z" fill="#0A1628" />
                        <path d="M80 6 C80 14 82 16 90 16 C82 16 80 18 80 26 C80 18 78 16 70 16 C78 16 80 14 80 6 Z" fill="#00C278" />
                    </svg>
                    <span className="auth-logo-text">SmartBank</span>
                </div>

                <h1 className="auth-title">{isSignup ? 'Create account' : 'Log in'}</h1>

                {error && <p className="auth-error">{error}</p>}

                <form onSubmit={handleSubmit} className="auth-form">
                    {isSignup && (
                        <div className="auth-field">
                            <label>Full name</label>
                            <input
                                type="text"
                                required
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="Alice Sharma"
                            />
                        </div>
                    )}

                    <div className="auth-field">
                        <label>Email</label>
                        <input
                            type="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="alice@test.com"
                        />
                    </div>

                    <div className="auth-field">
                        <label>Password</label>
                        <input
                            type="password"
                            required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="••••••••"
                        />
                    </div>

                    <button type="submit" disabled={loading} className="auth-submit">
                        {loading ? 'Please wait...' : isSignup ? 'Sign up' : 'Continue'}
                    </button>
                </form>

                <div className="auth-footer">
                    <button type="button" onClick={handleDemo} className="auth-link-demo">
                        Try demo
                    </button>
                    <button
                        type="button"
                        onClick={() => { setIsSignup(!isSignup); setError(''); }}
                        className="auth-link-switch"
                    >
                        {isSignup ? 'Log in' : 'Create account'}
                    </button>
                </div>
            </div>
        </div>
    );
}