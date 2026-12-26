import { useEffect, useState } from 'react';
import {
    ConnectionState,
    LiveKitRoom,
    RoomAudioRenderer,
    useConnectionState,
    useLocalParticipant,
    useTracks,
    useTrackVolume,
} from '@livekit/components-react';
import { Track } from 'livekit-client';
import './VoiceCallButton.css';

const AI_API_URL = import.meta.env.VITE_AI_API_URL.replace(/\/+$/, '');

function formatDuration(totalSeconds) {
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${String(seconds).padStart(2, '0')}`;
}

function ActiveCall({ onEnd }) {
    const connected = useConnectionState() === ConnectionState.Connected;
    const { microphoneTrack } = useLocalParticipant();
    const agentTrack = useTracks([Track.Source.Microphone]).find(
        (ref) => !ref.participant.isLocal
    );
    const userVolume = useTrackVolume(microphoneTrack?.track);
    const agentVolume = useTrackVolume(agentTrack);
    const [seconds, setSeconds] = useState(0);

    // Ball follows whichever voice is louder: yours or the AI's
    const level = Math.min(1, Math.max(userVolume, agentVolume) * 3);

    // Start counting as soon as the voice widget opens
    useEffect(() => {
        const startedAt = Date.now();
        const id = setInterval(
            () => setSeconds(Math.floor((Date.now() - startedAt) / 1000)),
            500
        );
        return () => clearInterval(id);
    }, []);

    return (
        <div className="voice-widget" role="dialog" aria-label="SmartBank AI call">
            <div
                className={`voice-orb ${connected ? '' : 'is-connecting'}`}
                style={{ '--level': level }}
                aria-hidden="true"
            >
                <div className="voice-orb-core" />
            </div>

            <span className="voice-timer">{formatDuration(seconds)}</span>

            <button type="button" className="voice-cancel" onClick={onEnd} aria-label="End call">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M6 6l12 12M18 6L6 18" />
                </svg>
            </button>
        </div>
    );
}

function MicIcon() {
    return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
            <rect x="9" y="3" width="6" height="11" rx="3" />
            <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
        </svg>
    );
}

export default function VoiceCallButton({ userName }) {
    const [connection, setConnection] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    async function startCall() {
        setError('');
        setLoading(true);
        try {
            const res = await fetch(`${AI_API_URL}/livekit-token`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ user_name: userName || 'SmartBank Customer' }),
            });
            const data = await res.json();
            if (!res.ok || data.error) {
                setError(data.error || 'Could not start voice call');
                return;
            }
            setConnection({ token: data.token, url: data.url });
        } catch {
            setError('Cannot reach AI voice service');
        } finally {
            setLoading(false);
        }
    }

    function endCall() {
        setConnection(null);
    }

    return (
        <div className="voice-call-wrap">
            {error && !connection && <div className="voice-call-error" role="alert">{error}</div>}

            {connection ? (
                <LiveKitRoom
                    token={connection.token}
                    serverUrl={connection.url}
                    connect={true}
                    audio={true}
                    video={false}
                    onDisconnected={endCall}
                    onError={(err) => {
                        setError(err.message || 'Voice call failed');
                        endCall();
                    }}
                    onMediaDeviceFailure={() => {
                        setError('Microphone unavailable. Please allow mic access.');
                        endCall();
                    }}
                >
                    <RoomAudioRenderer />
                    <ActiveCall onEnd={endCall} />
                </LiveKitRoom>
            ) : (
                <button
                    type="button"
                    onClick={startCall}
                    disabled={loading}
                    className="voice-launcher"
                    aria-label="Talk to SmartBank AI"
                >
                    {loading ? <span className="voice-spinner" /> : <MicIcon />}
                    <span className="voice-launcher-label">
                        {loading ? 'Connecting...' : 'Talk to SmartBank AI'}
                    </span>
                </button>
            )}
        </div>
    );
}