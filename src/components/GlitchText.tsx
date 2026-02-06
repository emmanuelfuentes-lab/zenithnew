import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
interface GlitchTextProps {
  text: string;
  className?: string;
  delay?: number;
}
const CHARS = '!@#$%^&*()_+-=[]{}|;:,.<>?/ABCDEFGHIJKLMNOPQRSTUVWXYZ';
export function GlitchText({
  text,
  className = '',
  delay = 0
}: GlitchTextProps) {
  const [displayText, setDisplayText] = useState('');
  const [isGlitching, setIsGlitching] = useState(true);
  useEffect(() => {
    let timeout: NodeJS.Timeout;
    let interval: NodeJS.Timeout;
    // Start delay
    timeout = setTimeout(() => {
      let iteration = 0;
      interval = setInterval(() => {
        setDisplayText(
          text.
          split('').
          map((char, index) => {
            if (index < iteration) {
              return text[index];
            }
            return CHARS[Math.floor(Math.random() * CHARS.length)];
          }).
          join('')
        );
        if (iteration >= text.length) {
          clearInterval(interval);
          setIsGlitching(false);
        }
        iteration += 1 / 3; // Speed of decoding
      }, 30);
    }, delay * 1000);
    return () => {
      clearTimeout(timeout);
      clearInterval(interval);
    };
  }, [text, delay]);
  return (
    <motion.div
      className={`font-cyber tracking-widest ${className} ${isGlitching ? 'neon-text-glow' : ''}`}
      initial={{
        opacity: 0
      }}
      animate={{
        opacity: 1
      }}
      transition={{
        duration: 0.1,
        delay: delay
      }}>

      {displayText}
    </motion.div>);

}