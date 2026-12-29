import { useEffect, useState } from 'react';
import UserSearch from './components/UserSearch';
import './TransferPage.css'

const API_URL = import.meta.env.VITE_API_URL.replace(/\/+$/, '');

export default function TransferPage({ token, onTransferSuccess, initialAccountNumber = '' }) {
    const [toAccountNumber, setToAccountNumber] = useState(initialAccountNumber);
    const [amount, setAmount] = useState('');
    const [description, setDescription] = useState('');
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (initialAccountNumber) {
            setToAccountNumber(initialAccountNumber);
        }
    }, [initialAccountNumber]);

    function handleSelectUser(user) {
        setToAccountNumber(user.account_number);
    }

    async function handleSubmit(e) {
        e.preventDefault();
        setMessage('');
        setError('');
        setLoading(true);

        try {
            const res = await fetch(`${API_URL}/api/transfers`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    toAccountNumber,
                    amount: Number(amount),
                    description,
                }),
            });
            const data = await res.json();
            if (!res.ok) return setError(data.error || 'Transfer failed');

            setMessage(`Sent ₹${amount} to ${toAccountNumber}`);
            setToAccountNumber('');
            setAmount('');
            setDescription('');
            onTransferSuccess(); // Refresh balance & history
        } catch {
            setError('Network error during transfer');
        } finally {
            setLoading(false);
        }
    }

    return (
        <section className="dash-card">
            <h2>Send money</h2>
            {message && <p className="dash-msg-ok">{message}</p>}
            {error && <p className="dash-msg-err">{error}</p>}

            <form onSubmit={handleSubmit} className="dash-form">
                <UserSearch token={token} onSelectUser={handleSelectUser} />
                <div className="dash-row">
                    <div className="dash-field">
                        <label>Receiver account #</label>
                        <input
                            type="text"
                            required
                            value={toAccountNumber}
                            onChange={(e) => setToAccountNumber(e.target.value)}
                            placeholder="SB000002"
                        />
                    </div>
                    <div className="dash-field">
                        <label>Amount (₹)</label>
                        <input
                            type="number"
                            min="1"
                            step="0.01"
                            required
                            value={amount}
                            onChange={(e) => setAmount(e.target.value)}
                            placeholder="100"
                        />
                    </div>
                </div>

                <div className="dash-field">
                    <label>Description</label>
                    <input
                        type="text"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Lunch"
                    />
                </div>

                <button type="submit" disabled={loading} className="dash-btn">
                    {loading ? 'Sending...' : 'Send money'}
                </button>
            </form>
        </section>
    );
}