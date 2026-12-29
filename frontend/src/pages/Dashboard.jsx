import { useEffect, useState } from 'react';
import BalancePage from './BalancePage';
import TransferPage from './TransferPage';
import ScannerPage from './ScannerPage';
import TransactionsPage from './TransactionPage';
import ProfilePage from './ProfilePage';

import './Dashboard.css';

const API_URL = import.meta.env.VITE_API_URL.replace(/\/+$/, '');

function SmartBankMark() {
    return (
        <svg width="26" height="26" viewBox="0 0 100 100" fill="none" aria-label="SmartBank">
            <path d="M46 18 L18 28 V52 C18 70 31 82 46 88 C61 82 74 70 74 52 V28 L46 18 Z" stroke="#0A1628" strokeWidth="7" strokeLinejoin="round" fill="#fff" />
            <path d="M30 43 H52 V35 L64 46 L52 57 V49 H30 V43 Z" fill="#00C278" />
            <path d="M62 63 H40 V71 L28 60 L40 49 V57 H62 V63 Z" fill="#0A1628" />
            <path d="M80 6 C80 14 82 16 90 16 C82 16 80 18 80 26 C80 18 78 16 70 16 C78 16 80 14 80 6 Z" fill="#00C278" />
        </svg>
    );
}

const NAV_ITEMS = [
    {
        id: 'balance',
        label: 'Balance',
        icon: (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z" />
                <path d="M16 12h.01" />
                <path d="M3 9h18" />
            </svg>
        ),
    },
    {
        id: 'transfer',
        label: 'Transfer',
        icon: (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M7 10h14l-4-4" />
                <path d="M17 14H3l4 4" />
            </svg>
        ),
    },
    {
        id: 'scanner',
        label: 'Scan',
        icon: (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 7V5a2 2 0 0 1 2-2h2" />
                <path d="M17 3h2a2 2 0 0 1 2 2v2" />
                <path d="M21 17v2a2 2 0 0 1-2 2h-2" />
                <path d="M7 21H5a2 2 0 0 1-2-2v-2" />
                <path d="M7 12h10" />
            </svg>
        ),
    },
    {
        id: 'transactions',
        label: 'History',
        icon: (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="9" />
                <path d="M12 7v5l3 2" />
            </svg>
        ),
    },
    {
        id: 'profile',
        label: 'Profile',
        icon: (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="8" r="4" />
                <path d="M4 20a8 8 0 0 1 16 0" />
            </svg>
        ),
    },
];

export default function Dashboard({ session, onLogout, onUserUpdate }) {
    const [activePage, setActivePage] = useState('balance');
    const [account, setAccount] = useState(session.account);
    const [transactions, setTransactions] = useState([]);
    const [prefillAccount, setPrefillAccount] = useState('');

    function handleScanSuccess(accountNumber) {
        setPrefillAccount(accountNumber);
        setActivePage('transfer');
    }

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
        <div className="dash-layout">
            {/* Mobile Top Header */}
            <header className="mobile-header">
                <div className="dash-brand">
                    <SmartBankMark />
                    <span>SmartBank</span>
                </div>
                <button type="button" onClick={onLogout} className="mobile-logout-btn" aria-label="Log out">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                        <path d="M16 17l5-5-5-5" />
                        <path d="M21 12H9" />
                    </svg>
                </button>
            </header>

            {/* Desktop Sidebar / Mobile Bottom Nav */}
            <aside className="dash-sidebar" aria-label="Main navigation">
                <div className="dash-sidebar-top">
                    <div className="dash-brand sidebar-brand">
                        <SmartBankMark />
                        <span>SmartBank</span>
                    </div>

                    <nav className="dash-nav-links">
                        {NAV_ITEMS.map((item) => (
                            <button
                                key={item.id}
                                type="button"
                                className={`dash-nav-item ${activePage === item.id ? 'active' : ''}`}
                                onClick={() => setActivePage(item.id)}
                                aria-label={item.label}
                                title={item.label}
                            >
                                <span className="dash-nav-icon">{item.icon}</span>
                                <span className="dash-nav-label">{item.label}</span>
                            </button>
                        ))}
                    </nav>
                </div>

                <div className="dash-sidebar-footer">
                    <button
                        type="button"
                        className={`dash-user-card ${activePage === 'profile' ? 'active' : ''}`}
                        onClick={() => setActivePage('profile')}
                    >
                        <span className="dash-nav-avatar">
                            {session.user.avatar_url ? (
                                <img src={session.user.avatar_url} alt={session.user.name} />
                            ) : (
                                session.user.name.charAt(0).toUpperCase()
                            )}
                        </span>
                        <span className="dash-user-meta">
                            <span className="dash-user-name">{session.user.name}</span>
                            <span className="dash-user-email">{session.user.email}</span>
                        </span>
                    </button>

                    <button type="button" onClick={onLogout} className="dash-logout">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                            <path d="M16 17l5-5-5-5" />
                            <path d="M21 12H9" />
                        </svg>
                        <span>Log out</span>
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="dash-main">
                <div className="dash-container">
                    {activePage === 'balance' && <BalancePage account={account} />}
                    {activePage === 'transfer' && (
                        <TransferPage
                            token={session.token}
                            onTransferSuccess={() => {
                                setPrefillAccount('');
                                loadData();
                            }}
                            initialAccountNumber={prefillAccount}
                        />
                    )}
                    {activePage === 'scanner' && (
                        <ScannerPage onScanSuccess={handleScanSuccess} />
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
                </div>
            </main>
        </div>
    );
}
