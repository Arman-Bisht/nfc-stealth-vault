import React, { useState, useEffect } from 'react';
import { decryptMessage } from '../utils/crypto';
import { readSecret } from '../utils/nfc';

export default function UnlockSecret({ isSimulated, initialPayload }) {
  const [status, setStatus] = useState({ type: 'idle', message: '' });
  const [password, setPassword] = useState('');
  const [payloadBase64, setPayloadBase64] = useState(initialPayload || '');
  const [decryptedSecret, setDecryptedSecret] = useState('');
  const [showPasswordModal, setShowPasswordModal] = useState(!!initialPayload);

  useEffect(() => {
    if (initialPayload) {
      setPayloadBase64(initialPayload);
      setShowPasswordModal(true);
    }
  }, [initialPayload]);

  const handleScan = async () => {
    setStatus({ type: 'loading', message: isSimulated ? 'Reading simulated storage...' : 'Ready. Tap NFC tag now.' });
    setDecryptedSecret('');
    
    try {
      const payload = await readSecret(isSimulated);
      setPayloadBase64(payload);
      setShowPasswordModal(true);
      setStatus({ type: 'idle', message: '' });
    } catch (err) {
      setStatus({ type: 'error', message: err.message || 'Failed to read tag.' });
    }
  };

  const handleDecrypt = async (e) => {
    e.preventDefault();
    if (!password) {
      setStatus({ type: 'error', message: 'Password is required to decrypt.' });
      return;
    }

    try {
      const secret = await decryptMessage(payloadBase64, password);
      setDecryptedSecret(secret);
      setShowPasswordModal(false);
      setPassword('');
      setStatus({ type: 'success', message: 'Secret successfully unlocked.' });
    } catch (err) {
      setStatus({ type: 'error', message: 'Incorrect password or corrupted data.' });
    }
  };

  return (
    <div className="glass-panel p-6 sm:p-10 w-full max-w-md mx-auto relative overflow-hidden">
      <h2 className="text-2xl font-bold mb-8 text-white tracking-tight">Unlock a Secret</h2>
      
      {!decryptedSecret && (
        <div className="flex flex-col items-center justify-center space-y-8 py-8">
          <div className="w-32 h-32 rounded-full bg-surface border border-border flex items-center justify-center shadow-lg group hover:border-brand/50 transition-colors cursor-pointer" onClick={handleScan}>
            <svg className="w-12 h-12 text-neutral-400 group-hover:text-brand transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 11c0 3.517-1.009 6.799-2.753 9.571m-3.44-2.04l.054-.09A13.916 13.916 0 008 11a4 4 0 118 0c0 1.017-.07 2.019-.203 3m-2.118 6.844A21.88 21.88 0 0015.171 17m3.839 1.132c.645-2.266.99-4.659.99-7.132A8 8 0 008 4.07M3 15.364c.64-1.319 1-2.8 1-4.364 0-1.457.39-2.823 1.07-4" />
            </svg>
          </div>
          <button
            onClick={handleScan}
            className="btn-primary w-full"
            disabled={status.type === 'loading'}
          >
            {status.type === 'loading' ? 'Scanning...' : 'Scan NFC Tag'}
          </button>
        </div>
      )}

      {decryptedSecret && (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="flex items-center gap-2 text-emerald-500 font-semibold tracking-wide uppercase text-xs">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
            Unlocked Secret
          </div>
          <div className="p-5 bg-surface border border-border rounded-xl text-neutral-200 whitespace-pre-wrap min-h-[140px] leading-relaxed">
            {decryptedSecret}
          </div>
          <button
            onClick={() => {
              setDecryptedSecret('');
              setPayloadBase64('');
            }}
            className="btn-secondary w-full"
          >
            Lock Again
          </button>
        </div>
      )}

      {status.message && !showPasswordModal && (
        <div className={`mt-6 p-4 rounded-xl text-sm font-medium ${
          status.type === 'error' ? 'bg-red-500/10 text-red-500 border border-red-500/20' : 
          status.type === 'success' ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20' : 
          status.type === 'loading' ? 'bg-brand/10 text-brand border border-brand/20 animate-pulse' : ''
        }`}>
          {status.message}
        </div>
      )}

      {/* Password Modal */}
      {showPasswordModal && (
        <div className="absolute inset-0 bg-[#0a0a0a]/95 backdrop-blur-md z-10 flex flex-col items-center justify-center p-8 animate-in fade-in duration-200">
          <form onSubmit={handleDecrypt} className="w-full max-w-sm space-y-6">
            <div className="text-center">
              <h3 className="text-2xl font-bold text-white mb-2">Tag Detected</h3>
              <p className="text-sm text-neutral-400">Enter password to decrypt payload.</p>
            </div>
            
            <input
              type="password"
              className="input-field text-center text-lg tracking-widest"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoFocus
            />
            
            {status.type === 'error' && (
              <p className="text-red-500 text-sm font-medium text-center">{status.message}</p>
            )}

            <div className="flex flex-col gap-3 pt-4">
              <button type="submit" className="btn-primary w-full">
                Unlock
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowPasswordModal(false);
                  setPassword('');
                  setStatus({ type: 'idle', message: '' });
                }}
                className="btn-secondary w-full"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
