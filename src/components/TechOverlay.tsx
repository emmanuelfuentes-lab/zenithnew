import React from 'react';
import { motion } from 'framer-motion';
export function TechOverlay() {
  const lineVariants = {
    hidden: {
      scaleX: 0,
      opacity: 0
    },
    visible: {
      scaleX: 1,
      opacity: 1,
      transition: {
        duration: 0.8,
        ease: 'circOut'
      }
    }
  };
  const cornerVariants = {
    hidden: {
      opacity: 0,
      scale: 0.8
    },
    visible: {
      opacity: 1,
      scale: 1,
      transition: {
        duration: 0.5,
        delay: 0.2
      }
    }
  };
  return (
    <div className="absolute inset-0 pointer-events-none z-10 p-4 md:p-12 flex flex-col justify-between">
      {/* Top Bar */}
      <div className="w-full flex justify-between items-start">
        <motion.div
          className="w-32 h-32 border-l-2 border-t-2 border-neon-red relative"
          variants={cornerVariants}
          initial="hidden"
          animate="visible">

          <div className="absolute top-0 left-0 w-2 h-2 bg-neon-red neon-glow" />
          <div className="absolute top-4 left-4 text-[10px] font-mono text-neon-red opacity-70">
            SYS.INIT_01
          </div>
        </motion.div>

        <div className="flex-1 mx-4 mt-2">
          <motion.div
            className="h-[1px] bg-neon-red/30 w-full"
            variants={lineVariants}
            initial="hidden"
            animate="visible" />

          <div className="flex justify-center space-x-2 mt-1">
            {[...Array(3)].map((_, i) =>
            <motion.div
              key={i}
              className="w-12 h-1 bg-neon-red/50"
              initial={{
                opacity: 0
              }}
              animate={{
                opacity: [0, 1, 0]
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                delay: i * 0.5
              }} />

            )}
          </div>
        </div>

        <motion.div
          className="w-32 h-32 border-r-2 border-t-2 border-neon-red relative"
          variants={cornerVariants}
          initial="hidden"
          animate="visible">

          <div className="absolute top-0 right-0 w-2 h-2 bg-neon-red neon-glow" />
          <div className="absolute top-4 right-4 text-[10px] font-mono text-neon-red opacity-70 text-right">
            NET.LINK_EST
            <br />
            SECURE
          </div>
        </motion.div>
      </div>

      {/* Middle Side Bars */}
      <div className="absolute top-1/2 left-4 md:left-12 -translate-y-1/2 h-48 w-1 bg-neon-red/20">
        <motion.div
          className="w-full bg-neon-red neon-glow"
          initial={{
            height: '0%'
          }}
          animate={{
            height: '100%'
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            repeatType: 'reverse'
          }} />

      </div>
      <div className="absolute top-1/2 right-4 md:right-12 -translate-y-1/2 h-48 w-1 bg-neon-red/20">
        <motion.div
          className="w-full bg-neon-red neon-glow"
          initial={{
            height: '0%'
          }}
          animate={{
            height: '100%'
          }}
          transition={{
            duration: 3,
            repeat: Infinity,
            repeatType: 'reverse'
          }} />

      </div>

      {/* Bottom Bar */}
      <div className="w-full flex justify-between items-end">
        <motion.div
          className="w-32 h-32 border-l-2 border-b-2 border-neon-red relative"
          variants={cornerVariants}
          initial="hidden"
          animate="visible">

          <div className="absolute bottom-0 left-0 w-2 h-2 bg-neon-red neon-glow" />
          <div className="absolute bottom-4 left-4 text-[10px] font-mono text-neon-red opacity-70">
            COORD: 34.0522
            <br />
            STATUS: ACTIVE
          </div>
        </motion.div>

        <div className="flex-1 mx-4 mb-2">
          <motion.div
            className="h-[1px] bg-neon-red/30 w-full"
            variants={lineVariants}
            initial="hidden"
            animate="visible" />

        </div>

        <motion.div
          className="w-32 h-32 border-r-2 border-b-2 border-neon-red relative"
          variants={cornerVariants}
          initial="hidden"
          animate="visible">

          <div className="absolute bottom-0 right-0 w-2 h-2 bg-neon-red neon-glow" />
          <div className="absolute bottom-4 right-4 text-[10px] font-mono text-neon-red opacity-70 text-right">
            VER: 2.4.0
            <br />
            CORP_ID: 9940
          </div>
        </motion.div>
      </div>

      {/* Background Grid */}
      <div className="absolute inset-0 bg-grid-pattern bg-[length:40px_40px] opacity-10 -z-10" />
    </div>);

}