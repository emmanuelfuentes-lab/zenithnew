import React from 'react';
import { motion } from 'framer-motion';
import { GlitchText } from './GlitchText';
interface WelcomePopupProps {
  userName: string;
  onContinue: () => void;
}
export function WelcomePopup({ userName, onContinue }: WelcomePopupProps) {
  return (
    <motion.div
      initial={{
        opacity: 0,
        scale: 1.2,
        filter: 'blur(10px)'
      }}
      animate={{
        opacity: 1,
        scale: 1,
        filter: 'blur(0px)'
      }}
      transition={{
        duration: 0.5,
        ease: 'circOut'
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm">

      <motion.div
        initial={{
          y: 50
        }}
        animate={{
          y: 0
        }}
        transition={{
          delay: 0.2,
          type: 'spring',
          stiffness: 100
        }}
        className="relative w-full max-w-lg p-1">

        {/* Border Glow */}
        <div className="absolute inset-0 bg-neon-red blur-md opacity-50 animate-pulse" />

        <div className="relative bg-dark-bg border-2 border-neon-red p-8 flex flex-col items-center text-center clip-cyber shadow-[0_0_50px_rgba(255,0,60,0.3)]">
          {/* Decorative Corners */}
          <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-neon-red" />
          <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-neon-red" />
          <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-neon-red" />
          <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-neon-red" />

          <motion.div
            initial={{
              scale: 0
            }}
            animate={{
              scale: 1
            }}
            transition={{
              delay: 0.4,
              type: 'spring'
            }}
            className="mb-6">

            <div className="w-16 h-16 border-2 border-neon-red rounded-full flex items-center justify-center mx-auto mb-4 bg-neon-red/10 animate-pulse-fast">
              <span className="text-3xl">👤</span>
            </div>
            <h2 className="text-neon-red font-cyber text-xl tracking-widest mb-2">
              IDENTITY CONFIRMED
            </h2>
            <motion.div
              initial={{
                width: 0
              }}
              animate={{
                width: '100%'
              }}
              transition={{
                delay: 0.6,
                duration: 0.5
              }}
              className="h-0.5 bg-neon-red/30 mb-6" />

          </motion.div>

          <div className="space-y-4 mb-8">
            <p className="text-neon-red/70 font-mono text-sm tracking-widest">
              WELCOME BACK, OPERATIVE
            </p>
            <GlitchText
              text={userName.toUpperCase()}
              className="text-4xl font-bold text-white font-cyber tracking-wider neon-text-glow" />

            <motion.p
              initial={{
                opacity: 0
              }}
              animate={{
                opacity: 1
              }}
              transition={{
                delay: 1
              }}
              className="text-xs font-mono text-neon-red/50 mt-4">

              SECURITY CLEARANCE: LEVEL 4<br />
              SYSTEM ACCESS: UNRESTRICTED
            </motion.p>
          </div>

          <motion.button
            whileHover={{
              scale: 1.05
            }}
            whileTap={{
              scale: 0.95
            }}
            onClick={onContinue}
            className="group relative px-8 py-3 bg-neon-red/10 border border-neon-red text-neon-red font-mono font-bold tracking-[0.2em] hover:bg-neon-red hover:text-black transition-all duration-300 overflow-hidden">

            <span className="relative z-10">INITIALIZE ZENITH OS</span>
            <div className="absolute inset-0 bg-neon-red transform -translate-x-full group-hover:translate-x-0 transition-transform duration-300 ease-out" />
          </motion.button>
        </div>
      </motion.div>
    </motion.div>);

}