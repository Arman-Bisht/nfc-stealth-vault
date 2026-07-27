import React from 'react';
import { isNfcSupported } from '../utils/nfc';

export default function StatusHeader({ isSimulated, setIsSimulated }) {
  const nfcSupported = isNfcSupported();

  return (
    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-4 bg-gray-900 border-b border-gray-800">
      <div className="flex items-center gap-3 mb-4 sm:mb-0">
        <div className="w-10 h-10 rounded-full bg-brand/20 flex items-center justify-center text-brand">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
          </svg>
        </div>
        <div>
          <h1 className="text-xl font-bold tracking-tight text-white">NFC Vault</h1>
          <p className="text-xs text-gray-400">Zero-Knowledge Hardware Storage</p>
        </div>
      </div>
      
      <div className="flex flex-col gap-2 w-full sm:w-auto">
        <div className="flex items-center gap-2 justify-between sm:justify-end text-sm">
          <span className="text-gray-400">Web NFC Support:</span>
          {nfcSupported ? (
            <span className="flex items-center gap-1 text-green-400 font-medium">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span> Native
            </span>
          ) : (
            <span className="text-red-400 font-medium">Unsupported</span>
          )}
        </div>

        <div className="flex items-center gap-3 justify-between sm:justify-end p-2 bg-gray-800 rounded-lg border border-gray-700">
          <span className="text-sm text-gray-300 font-medium">Simulated Mode</span>
          <label className="relative inline-flex items-center cursor-pointer">
            <input 
              type="checkbox" 
              className="sr-only peer" 
              checked={isSimulated}
              onChange={(e) => setIsSimulated(e.target.checked)}
            />
            <div className="w-11 h-6 bg-gray-600 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-brand"></div>
          </label>
        </div>
      </div>
    </div>
  );
}
