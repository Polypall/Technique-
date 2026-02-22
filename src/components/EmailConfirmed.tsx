import React from 'react';
import { motion } from 'motion/react';
import { CheckCircle2, Rocket } from 'lucide-react';

export default function EmailConfirmed() {
  return (
    <div className="min-h-screen flex items-center justify-center opening-bg p-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass-panel p-8 rounded-3xl w-full max-w-md text-center"
      >
        <div className="w-24 h-24 mx-auto bg-tech-blue/20 rounded-full flex items-center justify-center border-4 border-tech-blue shadow-[0_0_30px_rgba(0,163,255,0.5)] mb-8">
          <CheckCircle2 className="text-tech-blue" size={48} />
        </div>
        
        <h1 className="text-3xl font-bold mb-4 italic tracking-tighter">Email Verified!</h1>
        <p className="text-tech-blue/70 mb-8 leading-relaxed">
          Welcome to the Technique community. Your email has been successfully confirmed. 
          You're now ready to connect with inventors and investors.
        </p>

        <button 
          onClick={() => window.location.href = '/'}
          className="w-full tech-button flex items-center justify-center gap-3"
        >
          <Rocket size={20} />
          Launch Technique
        </button>
      </motion.div>
    </div>
  );
}
