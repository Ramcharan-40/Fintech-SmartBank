import { useRef, useState } from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import './ProfilePage.css';

const API_URL = import.meta.env.VITE_API_URL.replace(/\/+$/, '');

function makePresetAvatar(bg, fg, label) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" rx="50" fill="${bg}"/><text x="50" y="54" text-anchor="middle" dominant-baseline="middle" font-family="Arial,sans-serif" font-size="42" font-weight="700" fill="${fg}">${label}</text></svg>`;
    return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

function resizeImageToDataUrl(file, size = 160) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onerror = () => reject(new Error('Could not read image'));
        reader.onload = () => {
            const img = new Image();
            img.onerror = () => reject(new Error('Invalid image file'));
            img.onload = () => {
                const canvas = document.createElement('canvas');
                canvas.width = size;
                canvas.height = size;
                const ctx = canvas.getContext('2d');

                const minSide = Math.min(img.width, img.height);
                const sx = (img.width - minSide) / 2;
                const sy = (img.height - minSide) / 2;
                ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);

                resolve(canvas.toDataURL('image/jpeg', 0.8));
            };
            img.src = reader.result;
        };
        reader.readAsDataURL(file);
    });
}

export default function ProfilePage({ session, account, onUserUpdate }) {
    const { user, token } = session;
    const fileInputRef = useRef(null);
    const [flipped, setFlipped] = useState(false);
    const [saving, setSaving] = useState(false);
    const [status, setStatus] = useState('');
    const [error, setError] = useState('');

    const initial = user.name.charAt(0).toUpperCase();
    const presetAvatars = [
        makePresetAvatar('#0A1628', '#00C278', initial),
        makePresetAvatar('#00C278', '#0A1628', initial),
        makePresetAvatar('#2563EB', '#FFFFFF', initial),
        makePresetAvatar('#7C3AED', '#FFFFFF', initial),
        makePresetAvatar('#EA580C', '#FFFFFF', initial),
    ];

    const phoneNumber = user.phone || '+91 98765 43210';
    const accountInfo = JSON.stringify({
        name: user.name,
        account: account?.account_number,
        bank: 'SmartBank',
    });

    async function saveAvatar(avatarUrl) {
        setSaving(true);
        setStatus('');
        setError('');
        try {
            const res = await fetch(`${API_URL}/api/auth/profile`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ avatar_url: avatarUrl }),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || 'Failed to update profile photo');

            if (onUserUpdate) {
                onUserUpdate(data.user);
            }
            setStatus(avatarUrl ? 'Profile photo updated!' : 'Profile photo removed.');
        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    }

    async function handleFileChange(e) {
        const file = e.target.files?.[0];
        if (!file) return;
        if (!file.type.startsWith('image/')) {
            setError('Please select an image file (PNG, JPG, or WebP).');
            return;
        }
        try {
            const dataUrl = await resizeImageToDataUrl(file, 160);
            await saveAvatar(dataUrl);
        } catch (err) {
            setError(err.message);
        } finally {
            e.target.value = '';
        }
    }

    return (
        <div className="flip-scene">
            <div className={`flip-card ${flipped ? 'is-flipped' : ''}`}>
                {/* FRONT SIDE — Profile Information */}
                <section className="flip-face flip-front">
                    <div className="flip-top-row">
                        <span className="flip-badge">Profile Card</span>
                        <button
                            type="button"
                            className="flip-toggle-btn"
                            onClick={() => setFlipped(true)}
                        >
                            Show QR ↻
                        </button>
                    </div>

                    <div className="profile-header">
                        <div className="profile-photo-container">
                            {user.avatar_url ? (
                                <img src={user.avatar_url} alt={user.name} className="profile-photo" />
                            ) : (
                                <div className="profile-photo-placeholder">{initial}</div>
                            )}
                        </div>

                        <div className="profile-photo-actions">
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept="image/*"
                                onChange={handleFileChange}
                                hidden
                            />
                            <button
                                type="button"
                                className="photo-btn primary"
                                disabled={saving}
                                onClick={() => fileInputRef.current?.click()}
                            >
                                {saving ? 'Saving...' : 'Upload photo'}
                            </button>
                            {user.avatar_url && (
                                <button
                                    type="button"
                                    className="photo-btn"
                                    disabled={saving}
                                    onClick={() => saveAvatar(null)}
                                >
                                    Remove
                                </button>
                            )}
                        </div>

                        <div className="avatar-presets">
                            <span className="preset-label">Or pick an avatar:</span>
                            <div className="preset-list">
                                {presetAvatars.map((avatar, index) => (
                                    <button
                                        key={index}
                                        type="button"
                                        className={`preset-btn ${user.avatar_url === avatar ? 'selected' : ''}`}
                                        disabled={saving}
                                        onClick={() => saveAvatar(avatar)}
                                        title="Use this avatar"
                                    >
                                        <img src={avatar} alt={`Avatar ${index + 1}`} />
                                    </button>
                                ))}
                            </div>
                        </div>

                        {status && <p className="profile-msg ok">{status}</p>}
                        {error && <p className="profile-msg err">{error}</p>}

                        <h2 className="profile-name">{user.name}</h2>
                        <p className="profile-tagline">Verified Account</p>
                    </div>

                    <div className="profile-details">
                        <div className="detail-item">
                            <span className="detail-label">Gmail</span>
                            <span className="detail-value">{user.email}</span>
                        </div>
                        <div className="detail-item">
                            <span className="detail-label">Phone Number</span>
                            <span className="detail-value">{phoneNumber}</span>
                        </div>
                        <div className="detail-item">
                            <span className="detail-label">Account Number</span>
                            <span className="detail-value">{account?.account_number}</span>
                        </div>
                    </div>
                </section>

                {/* BACK SIDE — QR Code */}
                <section className="flip-face flip-back">
                    <div className="flip-top-row">
                        <span className="flip-badge dark">SmartBank Pay QR</span>
                        <button
                            type="button"
                            className="flip-toggle-btn dark"
                            onClick={() => setFlipped(false)}
                        >
                            ↻ Profile
                        </button>
                    </div>

                    <div className="qr-back-body">
                        <div className="qr-container">
                            <QRCodeCanvas
                                value={accountInfo}
                                size={200}
                                bgColor="#ffffff"
                                fgColor="#0a1628"
                                level="H"
                                includeMargin={true}
                            />
                        </div>

                        <div className="qr-back-meta">
                            <h3>{user.name}</h3>
                            <p className="qr-account-no">{account?.account_number}</p>
                            <p className="qr-hint">Scan this QR code to send money instantly</p>
                        </div>
                    </div>
                </section>
            </div>
        </div>
    );
}
