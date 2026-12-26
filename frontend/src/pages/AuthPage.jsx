import { useState } from 'react';
import './AuthPage.css';

const API_URL = import.meta.env.VITE_API_URL.replace(/\/+$/, '');

const FEATURES = [
    ['↗', 'Money transfers', 'Send demo money between test accounts.'],
    ['▤', 'Transaction history', 'See balances and past transfers.'],
    ['✦', 'AI assistant', 'Ask about sample policies by chat or voice.'],
];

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

            if (!res.ok) {
                setError(data.error || 'Something went wrong');
                return;
            }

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
            sendRequest('/api/auth/signup', {
                name,
                email,
                password,
            });
        } else {
            sendRequest('/api/auth/login', {
                email,
                password,
            });
        }
    }

    return (
        <main className="auth-page">
            <header className="auth-header">
                <div className="auth-logo">
                    <svg
                        viewBox="0 0 100 100"
                        fill="none"
                        aria-hidden="true"
                    >
                        <path
                            d="M46 18 L18 28 V52 C18 70 31 82 46 88 C61 82 74 70 74 52 V28 L46 18 Z"
                            stroke="#0A1628"
                            strokeWidth="7"
                            strokeLinejoin="round"
                            fill="#fff"
                        />
                        <path
                            d="M30 43 H52 V35 L64 46 L52 57 V49 H30 V43 Z"
                            fill="#00C278"
                        />
                        <path
                            d="M62 63 H40 V71 L28 60 L40 49 V57 H62 V63 Z"
                            fill="#0A1628"
                        />
                        <path
                            d="M80 6 C80 14 82 16 90 16 C82 16 80 18 80 26 C80 18 78 16 70 16 C78 16 80 14 80 6 Z"
                            fill="#00C278"
                        />
                    </svg>
                    <span className="auth-logo-text">SmartBank</span>
                    <span className="auth-badge">Demo</span>
                </div>
            </header>

            <div className="auth-shell">
                <section className="auth-info-panel">

                    <div className="auth-info-content">
                        <h1>Simple banking, <span>clearly shown.</span></h1>
                        <p className="auth-description">
                            A student project that demonstrates a modern digital banking app.
                        </p>

                        <ul className="auth-features">
                            {FEATURES.map(([icon, title, text]) => (
                                <li key={title} className="auth-feature">
                                    <span className="feature-icon" aria-hidden="true">{icon}</span>
                                    <div>
                                        <h3>{title}</h3>
                                        <p>{text}</p>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </div>

                </section>

                <section className="auth-form-panel">
                    <div className="auth-card">
                        <h2 className="auth-title">
                            {isSignup ? 'Open a demo account' : 'Log in'}
                        </h2>

                        {error && <p className="auth-error" role="alert">{error}</p>}

                        <form onSubmit={handleSubmit} className="auth-form">
                            {isSignup && (
                                <div className="auth-field">
                                    <label htmlFor="auth-name">Name</label>
                                    <input
                                        id="auth-name"
                                        type="text"
                                        autoComplete="off"
                                        required
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        placeholder="Test User"
                                    />
                                </div>
                            )}

                            <div className="auth-field">
                                <label htmlFor="auth-email">{isSignup ? 'Test email' : 'Email'}</label>
                                <input
                                    id="auth-email"
                                    type="email"
                                    autoComplete="username"
                                    required
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="you@example.com"
                                />
                            </div>

                            <div className="auth-field">
                                <label htmlFor="auth-password">{isSignup ? 'New test password' : 'Password'}</label>
                                <input
                                    id="auth-password"
                                    type="password"
                                    autoComplete={isSignup ? 'new-password' : 'current-password'}
                                    required
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="Demo password only"
                                />
                            </div>

                            <button type="submit" disabled={loading} className="auth-submit">
                                {loading ? 'Please wait...' : isSignup ? 'Create account' : 'Log in'}
                            </button>
                        </form>

                        <div className="auth-footer">
                            <p>
                                {isSignup ? 'Already have an account?' : "Don't have an account?"}
                                <button
                                    type="button"
                                    onClick={() => {
                                        setIsSignup(!isSignup);
                                        setError('');
                                    }}
                                    className="auth-link-switch"
                                >
                                    {isSignup ? 'Log in' : 'Sign up'}
                                </button>
                            </p>
                        </div>

                        <p className="auth-notice" role="note">
                            <strong>Student demo. Not a real bank.</strong>
                            Do not enter real bank details or a password you use elsewhere.
                        </p>
                    </div>
                </section>
            </div>

            <footer className="auth-page-footer">
                © 2026 SmartBank demo · Portfolio project · No real money or banking services
            </footer>
        </main>
    );
}