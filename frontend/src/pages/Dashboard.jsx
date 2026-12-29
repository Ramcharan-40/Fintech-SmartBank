import { useEffect, useState } from 'react';
import BalancePage from './BalancePage';
import TransferPage from './TransferPage';
import TransactionsPage from './TransactionPage';
import ProfilePage from './ProfilePage';

import './Dashboard.css';

const API_URL = import.meta.env.VITE_API_URL.replace(/\/+$/, '');

export default function Dashboard({ session, onLogout, onUserUpdate }) {
    const [activePage, setActivePage] = useState('balance');
    const [account, setAccount] = useState(session.account);
    const [transactions, setTransactions] = useState([]);

    async function loadData() {
        try {
            const res = await fetch(`${API_URL}/api/transfers`, {
                headers: { Authorization: `Bearer ${session.token}` },
            });
            const data = await res.json();
            if (!res.ok) {
                if (res.status === 401) onLogout();
                return;
            }
            setAccount(data.account);
            setTransactions(data.transactions);
        } catch {
            console.error('Could not load account data');
        }
    }

    useEffect(() => {
        loadData();
    }, []);

    return (
        <div className="dash-page">
            <nav className="dash-nav">
                <div className="dash-brand">
                    <svg width="24" height="24" viewBox="0 0 100 100" fill="none">
                        <path d="M46 18 L18 28 V52 C18 70 31 82 46 88 C61 82 74 70 74 52 V28 L46 18 Z" stroke="#0A1628" strokeWidth="7" strokeLinejoin="round" fill="#fff" />
                        <path d="M30 43 H52 V35 L64 46 L52 57 V49 H30 V43 Z" fill="#00C278" />
                        <path d="M62 63 H40 V71 L28 60 L40 49 V57 H62 V63 Z" fill="#0A1628" />
                        <path d="M80 6 C80 14 82 16 90 16 C82 16 80 18 80 26 C80 18 78 16 70 16 C78 16 80 14 80 6 Z" fill="#00C278" />
                    </svg>
                    <span>SmartBank</span>
                </div>

                <div className="dash-links">
                    <button
                        className={`dash-tab ${activePage === 'balance' ? 'active' : ''}`}
                        onClick={() => setActivePage('balance')}
                    >
                        Balance
                    </button>
                    <button
                        className={`dash-tab ${activePage === 'transfer' ? 'active' : ''}`}
                        onClick={() => setActivePage('transfer')}
                    >
                        Transfer
                    </button>
                    <button
                        className={`dash-tab ${activePage === 'transactions' ? 'active' : ''}`}
                        onClick={() => setActivePage('transactions')}
                    >
                        History
                    </button>
                    <button
                        className={`dash-tab ${activePage === 'profile' ? 'active' : ''}`}
                        onClick={() => setActivePage('profile')}
                    >
                        Profile
                    </button>
                </div>

                <div className="dash-nav-right">
                    <button
                        type="button"
                        className={`dash-user-btn ${activePage === 'profile' ? 'active' : ''}`}
                        onClick={() => setActivePage('profile')}
                    >
                        <span className="dash-nav-avatar">
                            {session.user.avatar_url ? (
                                <img src={session.user.avatar_url} alt={session.user.name} />
                            ) : (
                                session.user.name.charAt(0).toUpperCase()
                            )}
                        </span>
                        <span className="dash-user-name">{session.user.name}</span>
                    </button>
                    <button onClick={onLogout} className="dash-logout">Log out</button>
                </div>
            </nav>

            <main className="dash-container">
                {activePage === 'balance' && <BalancePage account={account} />}
                {activePage === 'transfer' && (
                    <TransferPage token={session.token} onTransferSuccess={loadData} />
                )}
                {activePage === 'transactions' && (
                    <TransactionsPage transactions={transactions} accountId={account?.id} />
                )}
                {activePage === 'profile' && (
                    <ProfilePage
                        session={session}
                        account={account}
                        onUserUpdate={onUserUpdate}
                    />
                )}
            </main>

        </div>

    );
}