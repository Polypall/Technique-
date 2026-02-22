import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import { motion } from 'motion/react';

export default function Auth() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);

    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      setLoading(false);
      return;
    }

    try {
      if (isLogin) {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      } else {
        const { error } = await supabase.auth.signUp({ 
          email, 
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/email-confirmed`
          }
        });
        if (error) throw error;
        setMessage("Verification email sent! Please check your inbox.");
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!email) {
      setError("Please enter your email first.");
      return;
    }
    setLoading(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      if (error) throw error;
      setMessage("Password reset link sent to your email.");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center opening-bg p-4">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-panel p-8 rounded-3xl w-full max-w-md text-center"
      >
        <div className="mb-8">
          <div className="w-32 h-32 mx-auto bg-tech-blue/20 rounded-full flex items-center justify-center border-4 border-tech-blue shadow-[0_0_30px_rgba(0,163,255,0.5)]">
            <img src="https://i.postimg.cc/DysZCR8N/circ.jpg" alt="Logo" className="w-24 h-24 rounded-full object-cover" />
          </div>
          <h1 className="text-3xl font-bold mt-4 tracking-tighter italic">Welcome to Tech-Connect</h1>
          <p className="text-tech-blue/70 text-sm">The site for inventors & investors</p>
        </div>

        <form onSubmit={handleAuth} className="space-y-4">
          <div className="text-left">
            <label className="block text-xs uppercase tracking-widest text-tech-blue/60 mb-1 ml-1">Email</label>
            <input 
              type="email" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full tech-input" 
              placeholder="engineer@tech.com"
              required
            />
          </div>

          <div className="text-left relative">
            <label className="block text-xs uppercase tracking-widest text-tech-blue/60 mb-1 ml-1">Password</label>
            <input 
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full tech-input pr-12" 
              placeholder="••••••••"
              required
            />
            <button 
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-8 text-tech-blue/50 hover:text-tech-blue"
            >
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>

          {error && <p className="text-red-500 text-xs mt-2">{error}</p>}
          {message && <p className="text-green-500 text-xs mt-2">{message}</p>}

          <button 
            type="submit" 
            disabled={loading}
            className="w-full tech-button mt-4 flex items-center justify-center gap-2"
          >
            {loading ? <Loader2 className="animate-spin" /> : (isLogin ? "Log In" : "Sign Up")}
          </button>
        </form>

        <div className="mt-6 flex flex-col gap-2 text-sm">
          <button 
            onClick={() => setIsLogin(!isLogin)}
            className="text-tech-blue hover:underline"
          >
            {isLogin ? "Need an account? Sign Up" : "Already have an account? Log In"}
          </button>
          <button 
            onClick={handleForgotPassword}
            className="text-tech-blue/60 hover:text-tech-blue hover:underline"
          >
            Forgot password?
          </button>
        </div>
      </motion.div>
    </div>
  );
}
