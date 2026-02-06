import React from 'react';
import { motion } from 'framer-motion';
export function ArasakaLogo({ className = '' }: {className?: string;}) {
  const pathVariants = {
    hidden: {
      pathLength: 0,
      opacity: 0
    },
    visible: {
      pathLength: 1,
      opacity: 1,
      transition: {
        pathLength: {
          duration: 2,
          ease: 'easeInOut'
        },
        opacity: {
          duration: 0.5
        }
      }
    }
  };
  const fillVariants = {
    hidden: {
      fillOpacity: 0
    },
    visible: {
      fillOpacity: 1,
      transition: {
        delay: 2,
        duration: 0.5
      }
    }
  };
  return (
    <div className={`relative ${className}`}>
      <motion.svg
        viewBox="0 0 200 200"
        className="w-full h-full neon-glow"
        initial="hidden"
        animate="visible">

        {/* Outer Circle Ring - Dashed */}
        <motion.circle
          cx="100"
          cy="100"
          r="90"
          stroke="#ff003c"
          strokeWidth="2"
          fill="none"
          strokeDasharray="10 5"
          variants={pathVariants}
          animate={{
            rotate: 360
          }}
          transition={{
            rotate: {
              duration: 20,
              repeat: Infinity,
              ease: 'linear'
            }
          }} />


        {/* Inner Circle Ring */}
        <motion.circle
          cx="100"
          cy="100"
          r="75"
          stroke="#ff003c"
          strokeWidth="1"
          fill="none"
          variants={pathVariants} />


        {/* The Tree / Logo Shape */}
        <motion.g variants={fillVariants}>
          {/* Central Stem */}
          <motion.path d="M95 100 L105 100 L105 160 L95 160 Z" fill="#ff003c" />
          {/* Top Circle */}
          <motion.circle cx="100" cy="70" r="25" fill="#ff003c" />
          {/* Left Circle */}
          <motion.circle cx="60" cy="110" r="20" fill="#ff003c" />
          {/* Right Circle */}
          <motion.circle cx="140" cy="110" r="20" fill="#ff003c" />

          {/* Connecting Lines */}
          <motion.path
            d="M100 95 L100 110 M75 105 L95 120 M125 105 L105 120"
            stroke="#ff003c"
            strokeWidth="8"
            strokeLinecap="round" />

        </motion.g>
      </motion.svg>
    </div>);

}