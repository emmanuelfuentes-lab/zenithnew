import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArasakaLogo } from './ArasakaLogo';
import { GlitchText } from './GlitchText';
import { TechOverlay } from './TechOverlay';
import { WelcomePopup } from './WelcomePopup';
import { ZenithService } from '../services/ZenithService';
interface CyberpunkLoaderProps {
  onComplete: (userName: string, userEmail: string) => void;
}
export function CyberpunkLoader({ onComplete }: CyberpunkLoaderProps) {
  const [progress, setProgress] = useState(0);
  const [accessGranted, setAccessGranted] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [step, setStep] = useState<'input' | 'loading' | 'granted' | 'welcome'>(
    'input'
  );
  const [userName, setUserName] = useState('');
  const [error, setError] = useState('');
  // Handle auth submission
  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email || !password) {
      setError('CREDENTIALS_REQUIRED');
      return;
    }
    if (authMode === 'register' && password !== confirmPassword) {
      setError('PASSPHRASE_MISMATCH');
      return;
    }
    try {
      let result;
      if (authMode === 'login') {
        result = await ZenithService.authenticate(email, password);
      } else {
        result = await ZenithService.register(email, password);
      }
      if (result.success && result.name) {
        setUserName(result.name);
        setStep('loading');
      } else {
        setError(result.error || 'AUTH_FAILURE_404');
      }
    } catch (err) {
      setError('SYSTEM_ERROR_500');
    }
  };
  // Handle loading progress
  useEffect(() => {
    if (step !== 'loading') return;
    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(timer);
          setStep('granted');
          return 100;
        }
        // Random increments for "hacking" feel
        return prev + Math.random() * 5;
      });
    }, 100);
    return () => clearInterval(timer);
  }, [step]);
  // Handle transition from Access Granted to Welcome
  useEffect(() => {
    if (step === 'granted') {
      const timer = setTimeout(() => {
        setStep('welcome');
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [step]);
  return (
    <div className="relative w-full h-screen bg-dark-bg flex flex-col items-center justify-center overflow-hidden">
      {/* CRT Effects */}
      <div className="scanline" />
      <div className="crt-flicker" />

      <TechOverlay />

      {/* Main Content Container */}
      <div className="z-20 flex flex-col items-center justify-center w-full max-w-2xl px-4">
        {/* Logo Section */}
        <div className="mb-12 relative">
          <ArasakaLogo className="w-48 h-48 md:w-64 md:h-64" />

          {/* Decorative rings around logo */}
          <motion.div
            className="absolute inset-0 border border-neon-red/20 rounded-full"
            animate={{
              scale: [1, 1.1, 1],
              opacity: [0.2, 0.5, 0.2]
            }}
            transition={{
              duration: 3,
              repeat: Infinity
            }} />

        </div>

        {/* INPUT STEP */}
        <AnimatePresence>
          {step === 'input' &&
          <motion.div
            initial={{
              opacity: 0,
              y: 20
            }}
            animate={{
              opacity: 1,
              y: 0
            }}
            exit={{
              opacity: 0,
              y: -20
            }}
            className="w-full max-w-md text-center">

              <GlitchText
              text={
              authMode === 'login' ?
              'IDENTITY VERIFICATION REQUIRED' :
              'NEW NEURAL LINK REGISTRATION'
              }
              className="text-neon-red font-cyber tracking-widest mb-6 text-sm" />


              <form
              onSubmit={handleAuthSubmit}
              className="relative group space-y-4">

                <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="ENTER_CORPORATE_EMAIL..."
                className="w-full bg-black/50 border-2 border-neon-red/50 p-4 text-neon-red font-mono text-center outline-none focus:border-neon-red focus:shadow-[0_0_20px_rgba(255,0,60,0.3)] transition-all placeholder:text-neon-red/30"
                autoFocus />

                <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="ENTER_PASSPHRASE..."
                className="w-full bg-black/50 border-2 border-neon-red/50 p-4 text-neon-red font-mono text-center outline-none focus:border-neon-red focus:shadow-[0_0_20px_rgba(255,0,60,0.3)] transition-all placeholder:text-neon-red/30" />


                {authMode === 'register' &&
              <motion.input
                initial={{
                  opacity: 0,
                  height: 0
                }}
                animate={{
                  opacity: 1,
                  height: 'auto'
                }}
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="CONFIRM_PASSPHRASE..."
                className="w-full bg-black/50 border-2 border-neon-red/50 p-4 text-neon-red font-mono text-center outline-none focus:border-neon-red focus:shadow-[0_0_20px_rgba(255,0,60,0.3)] transition-all placeholder:text-neon-red/30" />

              }

                {error &&
              <motion.div
                initial={{
                  opacity: 0
                }}
                animate={{
                  opacity: 1
                }}
                className="text-red-500 font-mono text-xs font-bold tracking-widest bg-red-900/20 p-2 border border-red-500/50">

                    ⚠ {error}
                  </motion.div>
              }

                <button
                type="submit"
                className="w-full bg-neon-red/10 border border-neon-red text-neon-red py-3 font-mono font-bold tracking-widest hover:bg-neon-red hover:text-black transition-all duration-300 uppercase text-sm mt-4">

                  {authMode === 'login' ? 'AUTHENTICATE' : 'INITIALIZE_LINK'}
                </button>

                <div className="absolute inset-0 border border-neon-red/20 pointer-events-none scale-105 opacity-0 group-focus-within:opacity-100 group-focus-within:scale-110 transition-all duration-500" />
              </form>

              <div className="mt-6 flex justify-center gap-4 text-[10px] font-mono">
                <button
                onClick={() => {
                  setAuthMode('login');
                  setError('');
                }}
                className={`uppercase tracking-widest hover:text-neon-red transition-colors ${authMode === 'login' ? 'text-neon-red font-bold underline' : 'text-neon-red/40'}`}>

                  LOGIN_PROTOCOL
                </button>
                <span className="text-neon-red/20">|</span>
                <button
                onClick={() => {
                  setAuthMode('register');
                  setError('');
                }}
                className={`uppercase tracking-widest hover:text-neon-red transition-colors ${authMode === 'register' ? 'text-neon-red font-bold underline' : 'text-neon-red/40'}`}>

                  NEW_IDENTITY
                </button>
              </div>

              <p className="mt-4 text-[10px] text-neon-red/40 font-mono">
                SECURE CONNECTION // ENCRYPTED CHANNEL
              </p>
            </motion.div>
          }
        </AnimatePresence>

        {/* LOADING STEP */}
        <AnimatePresence>
          {(step === 'loading' || step === 'granted' || step === 'welcome') &&
          <motion.div
            initial={{
              opacity: 0
            }}
            animate={{
              opacity: 1
            }}
            className="w-full flex flex-col items-center">

              {/* Text Section */}
              <div className="text-center space-y-2 mb-12">
                <GlitchText
                text="ARASAKA"
                className="text-5xl md:text-7xl font-bold text-neon-red"
                delay={0} />

                <GlitchText
                text="アラサカ社"
                className="text-xl md:text-2xl text-neon-red/80"
                delay={0.5} />

                <motion.div
                initial={{
                  opacity: 0
                }}
                animate={{
                  opacity: 1
                }}
                transition={{
                  delay: 1
                }}
                className="text-xs font-mono text-neon-red/60 tracking-[0.5em] mt-4">

                  CORPORATE SECURITY DIVISION
                </motion.div>
              </div>

              {/* Loading Bar Section */}
              <div className="w-full max-w-md space-y-2">
                <div className="flex justify-between text-xs font-mono text-neon-red">
                  <GlitchText
                  text={
                  step === 'loading' ?
                  'ESTABLISHING NEURAL LINK...' :
                  'LINK ESTABLISHED'
                  }
                  delay={0} />

                  <span>{Math.min(100, Math.floor(progress))}%</span>
                </div>

                <div className="h-2 w-full bg-neon-red-dim/30 border border-neon-red/30 relative overflow-hidden">
                  <motion.div
                  className="h-full bg-neon-red neon-glow"
                  style={{
                    width: `${progress}%`
                  }} />

                  <div className="absolute inset-0 bg-[url('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAQAAAAECAYAAACp8Z5+AAAAIklEQVQIW2NkQAKrVq36zwjjgzhhYWGMYAEYB8RmROaABADeOQ8CXl/xfgAAAABJRU5ErkJggg==')] opacity-30" />
                </div>

                <div className="flex justify-between text-[10px] font-mono text-neon-red/50 uppercase">
                  <span>Mem: 64TB</span>
                  <span>Encr: AES-4096</span>
                  <span>Node: Tokyo-03</span>
                </div>
              </div>
            </motion.div>
          }
        </AnimatePresence>

        {/* Access Granted Message */}
        <AnimatePresence>
          {step === 'granted' &&
          <motion.div
            initial={{
              opacity: 0,
              scale: 0.8
            }}
            animate={{
              opacity: 1,
              scale: 1
            }}
            exit={{
              opacity: 0,
              scale: 1.2
            }}
            className="absolute bottom-24 bg-neon-red text-black px-6 py-2 font-bold font-cyber tracking-widest text-lg neon-glow">

              ACCESS GRANTED
            </motion.div>
          }
        </AnimatePresence>
      </div>

      {/* Welcome Popup */}
      <AnimatePresence>
        {step === 'welcome' &&
        <WelcomePopup
          userName={userName}
          onContinue={() => onComplete(userName, email)} />

        }
      </AnimatePresence>

      {/* Floating Particles/Code */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {[...Array(10)].map((_, i) =>
        <motion.div
          key={i}
          className="absolute text-neon-red/20 font-mono text-xs"
          initial={{
            x: Math.random() * window.innerWidth,
            y: window.innerHeight + 100
          }}
          animate={{
            y: -100,
            opacity: [0, 1, 0]
          }}
          transition={{
            duration: 5 + Math.random() * 5,
            repeat: Infinity,
            delay: Math.random() * 5,
            ease: 'linear'
          }}>

            {Math.random().toString(16).substring(2, 10).toUpperCase()}
          </motion.div>
        )}
      </div>
    </div>);

}