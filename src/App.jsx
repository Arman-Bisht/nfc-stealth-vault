import React, { useState, useEffect } from 'react';
import StatusHeader from './components/StatusHeader';
import LockSecret from './components/LockSecret';
import UnlockSecret from './components/UnlockSecret';
import { isNfcSupported } from './utils/nfc';

function App() {
  const [activeTab, setActiveTab] = useState('lock'); // 'lock' or 'unlock'
  const [isSimulated, setIsSimulated] = useState(!isNfcSupported());
  const [initialPayload, setInitialPayload] = useState(null);

  useEffect(() => {
    const hash = window.location.hash;
    if (hash.startsWith('#payload=')) {
      const extractedPayload = hash.split('#payload=')[1];
      
      // 1. Switch Active Tab to "Unlock Secret"
      setActiveTab('unlock');
      
      // 2. Pass 'extractedPayload' down
      setInitialPayload(extractedPayload);
      
      // 3. Optional: clear the hash from the URL so it looks clean
      window.history.replaceState(null, '', window.location.pathname);
    }
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-gray-950 text-gray-100 selection:bg-brand/30">
      <StatusHeader isSimulated={isSimulated} setIsSimulated={setIsSimulated} />
      
      <main className="flex-1 flex flex-col items-center p-4 sm:p-6 w-full max-w-5xl mx-auto">
        <div className="flex bg-gray-900 rounded-xl p-1 mb-6 border border-gray-800 shadow-lg w-full max-w-md">
          <button
            onClick={() => setActiveTab('lock')}
            className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-all ${
              activeTab === 'lock' 
                ? 'bg-brand text-white shadow-md' 
                : 'text-gray-400 hover:text-gray-200 hover:bg-gray-800'
            }`}
          >
            Lock Secret
          </button>
          <button
            onClick={() => setActiveTab('unlock')}
            className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-all ${
              activeTab === 'unlock' 
                ? 'bg-brand text-white shadow-md' 
                : 'text-gray-400 hover:text-gray-200 hover:bg-gray-800'
            }`}
          >
            Unlock Secret
          </button>
        </div>

        <div className="w-full relative">
          {activeTab === 'lock' ? (
            <LockSecret isSimulated={isSimulated} />
          ) : (
            <UnlockSecret isSimulated={isSimulated} initialPayload={initialPayload} />
          )}
        </div>
      </main>

      <footer className="py-6 text-center text-xs text-gray-600 border-t border-gray-900 mt-auto">
        Built with Web Crypto API and Web NFC API. Client-side encryption only.
      </footer>
    </div>
  );
}

export default App;
