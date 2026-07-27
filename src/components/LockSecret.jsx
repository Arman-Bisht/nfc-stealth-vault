import React, { useState } from 'react';
import { encryptMessage } from '../utils/crypto';
import { writeSecret } from '../utils/nfc';

export default function LockSecret({ isSimulated }) {
  const [secret, setSecret] = useState('');
  const [password, setPassword] = useState('');
  const [status, setStatus] = useState({ type: 'idle', message: '' }); // idle, loading, success, error

  const handleLock = async (e) => {
    e.preventDefault();
    if (!secret || !password) {
      setStatus({ type: 'error', message: 'Secret and password are required.' });
      return;
    }

    setStatus({ type: 'loading', message: isSimulated ? 'Encrypting and saving...' : 'Encrypting... Tap NFC tag now.' });

    try {
      const payloadBase64 = await encryptMessage(secret, password);
      await writeSecret(payloadBase64, isSimulated);
      
      setStatus({ type: 'success', message: 'Secret securely locked on tag!' });
      setSecret('');
      setPassword('');
      
      setTimeout(() => {
        setStatus({ type: 'idle', message: '' });
      }, 5000);
    } catch (err) {
      setStatus({ type: 'error', message: err.message || 'Failed to lock secret.' });
    }
  };

  return (
    <div className="glass-panel p-6 sm:p-8 w-full max-w-md mx-auto mt-6">
      <h2 className="text-2xl font-bold mb-6 text-white text-center">Lock a Secret</h2>
      
      <form onSubmit={handleLock} className="space-y-5">
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">Secret Message</label>
          <textarea
            className="input-field min-h-[120px] resize-y"
            placeholder="Enter the secret you want to hide..."
            value={secret}
            onChange={(e) => setSecret(e.target.value)}
            disabled={status.type === 'loading'}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">Decryption Password</label>
          <input
            type="password"
            className="input-field"
            placeholder="Enter a strong password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={status.type === 'loading'}
          />
        </div>

        {status.message && (
          <div className={`p-3 rounded-lg text-sm font-medium text-center ${
            status.type === 'error' ? 'bg-red-500/20 text-red-400 border border-red-500/50' : 
            status.type === 'success' ? 'bg-green-500/20 text-green-400 border border-green-500/50' : 
            status.type === 'loading' ? 'bg-brand/20 text-brand-300 border border-brand/50 animate-pulse' : ''
          }`}>
            {status.message}
          </div>
        )}

        <button
          type="submit"
          className="btn-primary w-full flex justify-center items-center gap-2"
          disabled={status.type === 'loading'}
        >
          {status.type === 'loading' ? (
            <>
              <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Processing...
            </>
          ) : (
            <>
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
              Lock Secret
            </>
          )}
        </button>
      </form>
    </div>
  );
}
