import React from 'react';
import { isNfcSupported } from '../utils/nfc';

export default function StatusHeader({ isSimulated, setIsSimulated }) {
  const nfcSupported = isNfcSupported();

  return (
    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-5 bg-[#0f0f0f] border-b border-border">
      <div className="flex items-center gap-4 mb-4 sm:mb-0">
        <div className="w-10 h-10 rounded-xl bg-surface border border-border flex items-center justify-center text-brand shadow-sm">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
          </svg>
        </div>
        <div>
          <h1 className="text-xl font-bold tracking-tight text-white">NFC Vault</h1>
          <p className="text-[11px] uppercase font-bold tracking-widest text-neutral-500 mt-0.5">Hardware Storage</p>
        </div>
      </div>
      
      <div className="flex flex-col gap-3 w-full sm:w-auto">
        <div className="flex items-center gap-2 justify-between sm:justify-end text-xs font-semibold tracking-wide uppercase">
          <span className="text-neutral-500">NFC Support:</span>
          {nfcSupported ? (
            <span className="flex items-center gap-1.5 text-emerald-500">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span> Native
            </span>
          ) : (
            <span className="text-red-500">Unsupported</span>
          )}
        </div>

        <div className="flex items-center gap-4 justify-between sm:justify-end py-1.5 px-3 bg-[#0a0a0a] rounded-lg border border-border shadow-inner">
          <span className="text-xs text-neutral-400 font-medium">Simulated Mode</span>
          <label className="relative inline-flex items-center cursor-pointer">
            <input 
              type="checkbox" 
              className="sr-only peer" 
              checked={isSimulated}
              onChange={(e) => setIsSimulated(e.target.checked)}
            />
            <div className="w-9 h-5 bg-[#222] peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-brand"></div>
          </label>
        </div>
      </div>
    </div>
  );
}
