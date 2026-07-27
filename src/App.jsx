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
      setActiveTab('unlock');
      setInitialPayload(extractedPayload);
      window.history.replaceState(null, '', window.location.pathname);
    }
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[#0a0a0a]">
      <StatusHeader isSimulated={isSimulated} setIsSimulated={setIsSimulated} />
      
      <main className="flex-1 flex flex-col items-center p-4 sm:p-8 w-full max-w-5xl mx-auto">
        <div className="flex bg-[#0f0f0f] rounded-2xl p-1.5 mb-8 border border-border shadow-sm w-full max-w-md">
          <button
            onClick={() => setActiveTab('lock')}
            className={`tab-btn ${activeTab === 'lock' ? 'tab-btn-active' : 'tab-btn-inactive'}`}
          >
            Lock Secret
          </button>
          <button
            onClick={() => setActiveTab('unlock')}
            className={`tab-btn ${activeTab === 'unlock' ? 'tab-btn-active' : 'tab-btn-inactive'}`}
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

      <footer className="py-8 text-center text-xs text-neutral-600 font-medium tracking-wide">
        CLIENT-SIDE ENCRYPTION ONLY &bull; ZERO KNOWLEDGE
      </footer>
    </div>
  );
}

export default App;
