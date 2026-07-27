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
    setStatus({ type: 'loading', message: isSimulated ? 'Reading from simulated storage...' : 'Ready to scan. Tap NFC tag now.' });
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
      setStatus({ type: 'success', message: 'Secret successfully unlocked!' });
    } catch (err) {
      setStatus({ type: 'error', message: 'Incorrect password or corrupted data.' });
    }
  };

  return (
    <div className="glass-panel p-6 sm:p-8 w-full max-w-md mx-auto mt-6 relative overflow-hidden">
      <h2 className="text-2xl font-bold mb-6 text-white text-center">Unlock a Secret</h2>
      
      {!decryptedSecret && (
        <div className="flex flex-col items-center justify-center space-y-6 py-6">
          <div className="w-24 h-24 rounded-full bg-brand/10 flex items-center justify-center border-4 border-brand/20 shadow-lg shadow-brand/10">
            <svg className="w-10 h-10 text-brand" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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
        <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <label className="block text-sm font-medium text-green-400 mb-2 flex items-center gap-2">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
            Unlocked Secret
          </label>
          <div className="p-4 bg-gray-900 border border-green-500/30 rounded-xl text-gray-200 whitespace-pre-wrap min-h-[120px]">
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
        <div className={`mt-4 p-3 rounded-lg text-sm font-medium text-center ${
          status.type === 'error' ? 'bg-red-500/20 text-red-400 border border-red-500/50' : 
          status.type === 'success' ? 'bg-green-500/20 text-green-400 border border-green-500/50' : 
          status.type === 'loading' ? 'bg-brand/20 text-brand-300 border border-brand/50 animate-pulse' : ''
        }`}>
          {status.message}
        </div>
      )}

      {/* Password Modal */}
      {showPasswordModal && (
        <div className="absolute inset-0 bg-surface/95 backdrop-blur-sm z-10 flex flex-col items-center justify-center p-6 animate-in fade-in duration-200">
          <form onSubmit={handleDecrypt} className="w-full space-y-4">
            <h3 className="text-xl font-bold text-white mb-2">Tag Detected</h3>
            <p className="text-sm text-gray-400 mb-4">Enter decryption password to unlock the secret.</p>
            
            <input
              type="password"
              className="input-field"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoFocus
            />
            
            {status.type === 'error' && (
              <p className="text-red-400 text-sm font-medium">{status.message}</p>
            )}

            <div className="flex gap-3 mt-6">
              <button
                type="button"
                onClick={() => {
                  setShowPasswordModal(false);
                  setPassword('');
                  setStatus({ type: 'idle', message: '' });
                }}
                className="btn-secondary flex-1"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn-primary flex-1"
              >
                Unlock
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
