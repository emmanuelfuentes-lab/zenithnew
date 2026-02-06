import React, { useState } from 'react';
import { CyberpunkLoader } from './components/CyberpunkLoader';
import { ZenithOS } from './components/ZenithOS';
export function App() {
  const [view, setView] = useState<'loader' | 'zenith'>('loader');
  const [userName, setUserName] = useState('');
  const [userEmail, setUserEmail] = useState('');
  const handleLoaderComplete = (name: string, email: string) => {
    setUserName(name);
    setUserEmail(email);
    setView('zenith');
  };
  return (
    <main className="w-full min-h-screen bg-black overflow-hidden">
      {view === 'loader' ?
      <CyberpunkLoader onComplete={handleLoaderComplete} /> :

      <ZenithOS userName={userName} userEmail={userEmail} />
      }
    </main>);

}