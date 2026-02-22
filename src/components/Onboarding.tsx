import React, { useState } from 'react';
import { supabase } from '../lib/supabase';
import { motion } from 'motion/react';
import { Upload, FileText, CheckCircle2, Loader2 } from 'lucide-react';
import { RoleType } from '../types';

const INDUSTRIES = [
  "Machine Learning / AI", "Information Technology (I.T.)", "Programming / Coding",
  "Electronics / Embedded Tech", "CAD / Design Engineering", "Computer Science",
  "Software Development / Engineering", "Web Development", "Data Science / Analytics",
  "Cybersecurity", "Cloud Computing", "DevOps / SRE", "Networking / Systems Administration",
  "UX / UI Design", "Robotics / IoT", "Construction", "Chemistry"
];

export default function Onboarding({ onComplete }: { onComplete: () => void }) {
  const [step, setStep] = useState(1);
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [roleType, setRoleType] = useState<RoleType>('inventor');
  const [selectedIndustries, setSelectedIndustries] = useState<string[]>([]);
  const [college, setCollege] = useState('');
  const [bio, setBio] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const toggleIndustry = (s: string) => {
    setSelectedIndustries(prev => 
      prev.includes(s) ? prev.filter(x => x !== s) : [...prev, s]
    );
  };

  const handleSubmit = async () => {
    if (!agreed) return;
    setLoading(true);
    setError(null);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("No user found");

      const { error: profileError } = await supabase.from('profiles').upsert({
        id: user.id,
        email: user.email,
        full_name: fullName,
        username: username || user.email?.split('@')[0] + Math.floor(Math.random() * 1000),
        role_type: roleType,
        industries: selectedIndustries,
        college,
        bio,
        created_at: new Date().toISOString()
      });

      if (profileError) throw profileError;
      onComplete();
    } catch (err: any) {
      console.error("Onboarding Error:", err);
      setError(err.message || "Failed to create profile. Please check your connection.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center circuit-bg p-4 overflow-y-auto">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass-panel p-8 rounded-3xl w-full max-w-2xl my-8"
      >
        {step === 1 && (
          <div className="space-y-6">
            <h2 className="text-3xl font-bold text-center border-b border-tech-blue/20 pb-4">Choose Specialty</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {INDUSTRIES.map(s => (
                <button
                  key={s}
                  onClick={() => toggleIndustry(s)}
                  className={`flex items-center gap-3 p-3 rounded-xl border transition-all ${
                    selectedIndustries.includes(s) 
                    ? 'bg-tech-blue/20 border-tech-blue text-tech-blue' 
                    : 'bg-black/20 border-tech-blue/10 hover:border-tech-blue/40'
                  }`}
                >
                  <div className={`w-5 h-5 rounded border flex items-center justify-center ${selectedIndustries.includes(s) ? 'bg-tech-blue border-tech-blue' : 'border-tech-blue/30'}`}>
                    {selectedIndustries.includes(s) && <CheckCircle2 size={14} className="text-white" />}
                  </div>
                  <span className="text-sm">{s}</span>
                </button>
              ))}
            </div>
            <button onClick={() => setStep(2)} className="w-full tech-button mt-4">Next Step</button>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-6">
            <h2 className="text-3xl font-bold text-center border-b border-tech-blue/20 pb-4">Account Details</h2>
            
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-widest text-tech-blue/60 mb-1">Full Name</label>
                  <input 
                    value={fullName}
                    onChange={e => setFullName(e.target.value)}
                    className="w-full tech-input" 
                    placeholder="Nikola Tesla"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-widest text-tech-blue/60 mb-1">Username</label>
                  <input 
                    value={username}
                    onChange={e => setUsername(e.target.value.replace(/[^a-zA-Z0-9_]/g, ''))}
                    className="w-full tech-input" 
                    placeholder="tesla_tech"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-widest text-tech-blue/60 mb-1">Account Type</label>
                <div className="grid grid-cols-3 gap-2">
                  {['inventor', 'investor', 'startup'].map(t => (
                    <button
                      key={t}
                      onClick={() => setRoleType(t as RoleType)}
                      className={`p-2 rounded-lg border text-xs capitalize transition-all ${
                        roleType === t ? 'bg-tech-blue border-tech-blue' : 'bg-black/20 border-tech-blue/20'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-widest text-tech-blue/60 mb-1">School / College</label>
                  <input 
                    value={college}
                    onChange={e => setCollege(e.target.value)}
                    className="w-full tech-input" 
                    placeholder="MIT"
                  />
                </div>
                <div className="flex flex-col justify-end">
                  <button className="flex items-center justify-center gap-2 p-3 rounded-xl border border-tech-blue/20 bg-black/20 hover:bg-tech-blue/10 transition-all">
                    <Upload size={18} />
                    <span className="text-xs">Add Profile Picture</span>
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-widest text-tech-blue/60 mb-1">Bio</label>
                <textarea 
                  value={bio}
                  onChange={e => setBio(e.target.value)}
                  className="w-full tech-input h-24 resize-none" 
                  placeholder="Tell us about your tech journey..."
                />
              </div>

              <button className="flex items-center justify-center gap-2 w-full p-3 rounded-xl border border-tech-blue/20 bg-black/20 hover:bg-tech-blue/10 transition-all">
                <FileText size={18} />
                <span className="text-xs">Add Resume PDF</span>
              </button>

              <div className="p-4 bg-black/40 rounded-xl border border-tech-blue/10 text-[10px] text-tech-blue/60 leading-relaxed">
                <p className="font-bold mb-2 text-center uppercase tracking-widest">Terms of Agreement</p>
                <p>By participating, you agree that: Technique is not liable for any interactions, communications, or consequences arising from your use of this service. Bullying, harassment, or any form of abusive behavior is strictly prohibited. Violations will be reported. Sexually explicit content is not permitted. Technique is not responsible for any events, outcomes, or risks associated with in-person meetings between users.</p>
              </div>

              {error && <p className="text-red-500 text-xs text-center">{error}</p>}

              <label className="flex items-center gap-3 cursor-pointer">
                <input 
                  type="checkbox" 
                  checked={agreed}
                  onChange={e => setAgreed(e.target.checked)}
                  className="w-5 h-5 rounded border-tech-blue/30 bg-black/20 text-tech-blue focus:ring-tech-blue"
                />
                <span className="text-sm text-tech-blue/80">I agree to terms & wish to continue</span>
              </label>
            </div>

            <div className="flex gap-4">
              <button onClick={() => setStep(1)} className="flex-1 p-3 rounded-full border border-tech-blue/20 hover:bg-tech-blue/10">Back</button>
              <button 
                onClick={handleSubmit}
                disabled={!agreed || loading}
                className="flex-2 tech-button disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {loading && <Loader2 className="animate-spin" size={18} />}
                {loading ? 'Creating...' : 'Create Account'}
              </button>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}
