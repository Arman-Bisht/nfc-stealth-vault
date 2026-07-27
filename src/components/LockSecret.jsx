import React, { useState } from 'react';
import { encryptMessage } from '../utils/crypto';
import { writeSecret } from '../utils/nfc';

export default function LockSecret({ isSimulated }) {
  const [secret, setSecret] = useState('');
  const [password, setPassword] = useState('');
  const [status, setStatus] = useState({ type: 'idle', message: '' }); 

  const handleLock = async (e) => {
    e.preventDefault();
    if (!secret || !password) {
      setStatus({ type: 'error', message: 'Secret and password are required.' });
      return;
    }

    setStatus({ type: 'loading', message: isSimulated ? 'Encrypting & Saving...' : 'Encrypting... Tap NFC tag now.' });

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
    <div className="glass-panel p-6 sm:p-10 w-full max-w-md mx-auto">
      <h2 className="text-2xl font-bold mb-8 text-white tracking-tight">Lock a Secret</h2>
      
      <form onSubmit={handleLock} className="space-y-6">
        <div className="space-y-2">
          <label className="block text-xs font-bold tracking-wide uppercase text-neutral-400">Secret Message</label>
          <textarea
            className="input-field min-h-[140px] resize-y"
            placeholder="Type your secret here..."
            value={secret}
            onChange={(e) => setSecret(e.target.value)}
            disabled={status.type === 'loading'}
          />
        </div>

        <div className="space-y-2">
          <label className="block text-xs font-bold tracking-wide uppercase text-neutral-400">Decryption Password</label>
          <input
            type="password"
            className="input-field"
            placeholder="Strong password required"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={status.type === 'loading'}
          />
        </div>

        {status.message && (
          <div className={`p-4 rounded-xl text-sm font-medium ${
            status.type === 'error' ? 'bg-red-500/10 text-red-500 border border-red-500/20' : 
            status.type === 'success' ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20' : 
            status.type === 'loading' ? 'bg-brand/10 text-brand border border-brand/20 animate-pulse' : ''
          }`}>
            {status.message}
          </div>
        )}

        <button
          type="submit"
          className="btn-primary w-full mt-4"
          disabled={status.type === 'loading'}
        >
          {status.type === 'loading' ? (
            'Processing...'
          ) : (
            'Lock Secret'
          )}
        </button>
      </form>
    </div>
  );
}
