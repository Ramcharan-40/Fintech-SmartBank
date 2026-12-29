import { useState, useEffect } from 'react';
import './UserSearch.css';

const API_URL = import.meta.env.VITE_API_URL.replace(/\/+$/, '');

export default function UserSearch({ token, onSelectUser }) {
    const [users, setUsers] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [isOpen, setIsOpen] = useState(false);

    useEffect(() => {
        if (isOpen && users.length === 0) {
            loadUsers();
        }
    }, [isOpen]);

    async function loadUsers() {
        setLoading(true);
        setError('');
        try {
            const res = await fetch(`${API_URL}/api/auth/users`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            const text = await res.text();
            let data;
            try {
                data = JSON.parse(text);
            } catch (e) {
                throw new Error('Server returned invalid response');
            }
            if (!res.ok) throw new Error(data.error || 'Failed to fetch users');
            setUsers(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    const filteredUsers = users.filter(user =>
        user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.account_number.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="user-search">
            <div className="search-input-wrapper">
                <input
                    type="text"
                    placeholder="Search by name, email or account #"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    onFocus={() => setIsOpen(true)}
                    className="search-input"
                />
                {searchTerm && (
                    <button type="button" className="clear-btn" onClick={() => setSearchTerm('')}>×</button>
                )}
            </div>

            {isOpen && (
                <div className="search-dropdown">
                    <div className="dropdown-header">
                        <span>Select User</span>
                        <button type="button" onClick={() => setIsOpen(false)} className="close-dropdown">Close</button>
                    </div>

                    {loading && <div className="search-status">Loading users...</div>}
                    {error && <div className="search-status error">{error}</div>}

                    {!loading && !error && filteredUsers.length === 0 && (
                        <div className="search-status">No users found</div>
                    )}

                    <div className="user-list">
                        {filteredUsers.map(user => (
                            <div
                                key={user.id}
                                className="user-item"
                                onClick={() => {
                                    onSelectUser(user);
                                    setIsOpen(false);
                                    setSearchTerm(user.name);
                                }}
                            >
                                <div className="user-avatar">
                                    {user.avatar_url ? (
                                        <img src={user.avatar_url} alt={user.name} />
                                    ) : (
                                        user.name.charAt(0).toUpperCase()
                                    )}
                                </div>
                                <div className="user-info">
                                    <div className="user-name">{user.name}</div>
                                    <div className="user-sub">{user.account_number} • {user.email}</div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
