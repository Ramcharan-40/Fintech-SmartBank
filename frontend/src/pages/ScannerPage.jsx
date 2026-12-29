import { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import './ScannerPage.css';

function parseSmartBankQr(text) {
    const trimmed = text.trim();
    try {
        const parsed = JSON.parse(trimmed);
        if (parsed && parsed.account) {
            return { accountNumber: String(parsed.account).trim(), name: parsed.name || '' };
        }
    } catch {
        // Not JSON — check if it's a plain account number like SB000002
    }
    if (/^SB\d{4,}$/i.test(trimmed)) {
        return { accountNumber: trimmed.toUpperCase(), name: '' };
    }
    return null;
}

export default function ScannerPage({ onScanSuccess }) {
    const scannerRef = useRef(null);
    const fileInputRef = useRef(null);
    const [scanning, setScanning] = useState(false);
    const [error, setError] = useState('');
    const [status, setStatus] = useState('');

    async function stopScanner() {
        if (scannerRef.current) {
            try {
                if (scannerRef.current.isScanning) {
                    await scannerRef.current.stop();
                }
                scannerRef.current.clear();
            } catch {
                // Ignore cleanup errors
            }
            scannerRef.current = null;
        }
        setScanning(false);
    }

    useEffect(() => {
        return () => {
            stopScanner();
        };
    }, []);

    function handleDecoded(decodedText) {
        const result = parseSmartBankQr(decodedText);
        if (!result) {
            setError('Not a valid SmartBank QR code.');
            return;
        }
        stopScanner();
        setStatus(`Found account ${result.accountNumber}${result.name ? ` (${result.name})` : ''}`);
        onScanSuccess(result.accountNumber, result.name);
    }

    async function startScanner() {
        setError('');
        setStatus('');
        try {
            const scanner = new Html5Qrcode('smartbank-qr-reader');
            scannerRef.current = scanner;
            setScanning(true);

            await scanner.start(
                { facingMode: 'environment' },
                { fps: 10, qrbox: { width: 220, height: 220 } },
                (decodedText) => handleDecoded(decodedText),
                () => {}
            );
        } catch {
            setScanning(false);
            setError('Camera access denied or unavailable. You can upload a QR image below.');
        }
    }

    async function handleFileUpload(e) {
        const file = e.target.files?.[0];
        if (!file) return;
        setError('');
        setStatus('');
        try {
            await stopScanner();
            const scanner = new Html5Qrcode('smartbank-qr-reader');
            const decodedText = await scanner.scanFile(file, true);
            scanner.clear();
            handleDecoded(decodedText);
        } catch {
            setError('Could not read a QR code from that image.');
        } finally {
            e.target.value = '';
        }
    }

    return (
        <section className="scan-card">
            <div className="scan-header">
                <h2>Scan QR to Pay</h2>
                <p>Point your camera at a SmartBank QR code from any user&apos;s Profile page.</p>
            </div>

            {error && <p className="scan-msg err">{error}</p>}
            {status && <p className="scan-msg ok">{status}</p>}

            <div className="scan-viewport-wrap">
                <div id="smartbank-qr-reader" className="scan-viewport" />
                {!scanning && (
                    <div className="scan-placeholder">
                        <svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M3 7V5a2 2 0 0 1 2-2h2" />
                            <path d="M17 3h2a2 2 0 0 1 2 2v2" />
                            <path d="M21 17v2a2 2 0 0 1-2 2h-2" />
                            <path d="M7 21H5a2 2 0 0 1-2-2v-2" />
                            <rect x="7" y="7" width="4" height="4" />
                            <rect x="13" y="7" width="4" height="4" />
                            <rect x="7" y="13" width="4" height="4" />
                            <path d="M13 13h4v4h-4z" />
                        </svg>
                        <span>Camera is paused</span>
                    </div>
                )}
            </div>

            <div className="scan-actions">
                {scanning ? (
                    <button type="button" onClick={stopScanner} className="scan-btn stop">
                        Stop camera
                    </button>
                ) : (
                    <button type="button" onClick={startScanner} className="scan-btn primary">
                        Start camera scan
                    </button>
                )}

                <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    hidden
                />
                <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="scan-btn"
                >
                    Upload QR image
                </button>
            </div>
        </section>
    );
}
