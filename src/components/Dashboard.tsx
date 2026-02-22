import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { 
  Home, User, Settings, Clock, 
  Wrench, AlertCircle, Heart, MessageSquare, 
  Share2, Search, LogOut, Loader2, X,
  Video, Image as ImageIcon, Send, FileText
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Profile, Post, RoleType } from '../types';

export default function Dashboard() {
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [view, setView] = useState<'home' | 'profile' | 'matches' | 'history'>('home');
  const [loading, setLoading] = useState(true);
  const [showReport, setShowReport] = useState<string | null>(null);
  const [showMatch, setShowMatch] = useState(false);

  useEffect(() => {
    const init = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        setUser(user);
        const { data: prof } = await supabase.from('profiles').select('*').eq('id', user.id).single();
        setProfile(prof);
        fetchPosts();
      }
      setLoading(false);
    };
    init();
  }, []);

  const fetchPosts = async () => {
    const { data } = await supabase
      .from('posts')
      .select('*, profiles(*)')
      .order('created_at', { ascending: false });
    if (data) setPosts(data);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    window.location.reload();
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center"><Loader2 className="animate-spin text-tech-blue" size={48} /></div>;

  return (
    <div className="min-h-screen circuit-bg pb-20 md:pb-0 md:pl-20">
      {/* Sidebar / Bottom Nav */}
      <nav className="fixed bottom-0 left-0 right-0 md:top-0 md:bottom-0 md:w-20 bg-black/80 backdrop-blur-xl border-t md:border-t-0 md:border-r border-tech-blue/20 flex md:flex-col items-center justify-around md:justify-center gap-8 p-4 z-50">
        <NavIcon icon={<Home />} active={view === 'home'} onClick={() => setView('home')} label="Home" />
        <NavIcon icon={<User />} active={view === 'profile'} onClick={() => setView('profile')} label="Profile" />
        <button 
          onClick={() => setShowMatch(true)}
          className="w-12 h-12 rounded-full bg-tech-blue/20 border border-tech-blue flex items-center justify-center text-tech-blue shadow-[0_0_15px_rgba(0,163,255,0.3)] hover:scale-110 transition-transform"
        >
          <img src="https://img.icons8.com/ios-filled/50/00a3ff/screw.png" className="w-6 h-6 invert" alt="Match" />
        </button>
        <NavIcon icon={<Clock />} active={view === 'history'} onClick={() => setView('history')} label="History" />
        <NavIcon icon={<Settings />} active={false} onClick={() => {}} label="Settings" />
        <button onClick={handleLogout} className="text-red-500/60 hover:text-red-500 transition-colors">
          <LogOut size={24} />
        </button>
      </nav>

      <main className="max-w-4xl mx-auto p-4 md:p-8">
        {view === 'home' && (
          <div className="space-y-6">
            <header className="flex items-center justify-between mb-8">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-tech-blue/40" size={18} />
                <input className="w-full tech-input pl-10" placeholder="Search tech projects..." />
              </div>
            </header>

            <CreatePost onPost={fetchPosts} />

            <div className="space-y-6">
              {posts.map(post => (
                <PostCard key={post.id} post={post} onReport={() => setShowReport(post.id)} />
              ))}
            </div>
          </div>
        )}

        {view === 'profile' && profile && (
          <ProfileView profile={profile} posts={posts.filter(p => p.user_id === profile.id)} />
        )}

        {view === 'history' && (
          <div className="space-y-6">
            <h2 className="text-3xl font-bold flex items-center gap-3">
              <Clock className="text-tech-blue" /> Match History
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Mock history for now */}
              <MatchHistoryCard name="Laila" specialty="Chemist" />
              <MatchHistoryCard name="August Role" specialty="Electrician" />
              <MatchHistoryCard name="Gru" specialty="Robotics" />
            </div>
          </div>
        )}
      </main>

      {/* Modals */}
      <AnimatePresence>
        {showReport && (
          <ReportModal targetId={showReport} onClose={() => setShowReport(null)} />
        )}
        {showMatch && (
          <MatchModal onClose={() => setShowMatch(false)} />
        )}
      </AnimatePresence>
    </div>
  );
}

function NavIcon({ icon, active, onClick, label }: any) {
  return (
    <button 
      onClick={onClick}
      className={`relative group flex flex-col items-center gap-1 transition-colors ${active ? 'text-tech-blue' : 'text-tech-blue/40 hover:text-tech-blue/70'}`}
    >
      {icon}
      <span className="text-[10px] uppercase tracking-tighter opacity-0 group-hover:opacity-100 transition-opacity absolute -bottom-4">{label}</span>
      {active && <motion.div layoutId="nav-active" className="absolute -left-4 w-1 h-6 bg-tech-blue rounded-full hidden md:block" />}
    </button>
  );
}

function CreatePost({ onPost }: { onPost: () => void }) {
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);

  const handlePost = async () => {
    if (!text) return;
    setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    const { error } = await supabase.from('posts').insert({
      user_id: user?.id,
      content: text,
      media_type: 'image',
      created_at: new Date().toISOString()
    });
    if (!error) {
      setText('');
      onPost();
    }
    setLoading(false);
  };

  return (
    <div className="glass-panel p-4 rounded-2xl border-tech-blue/20">
      <textarea 
        value={text}
        onChange={e => setText(e.target.value)}
        placeholder="Share your latest tech discovery..."
        className="w-full bg-transparent border-none focus:ring-0 resize-none h-20 text-sm"
      />
      <div className="flex items-center justify-between mt-4 pt-4 border-t border-tech-blue/10">
        <div className="flex gap-4">
          <button className="text-tech-blue/60 hover:text-tech-blue transition-colors"><ImageIcon size={20} /></button>
          <button className="text-tech-blue/60 hover:text-tech-blue transition-colors"><Video size={20} /></button>
        </div>
        <button 
          onClick={handlePost}
          disabled={loading || !text}
          className="tech-button py-1.5 px-4 text-sm flex items-center gap-2"
        >
          {loading ? <Loader2 className="animate-spin" size={16} /> : <Send size={16} />}
          Post
        </button>
      </div>
    </div>
  );
}

function PostCard({ post, onReport }: { post: Post, onReport: () => void, key?: string }) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-panel rounded-2xl overflow-hidden border-tech-blue/10"
    >
      <div className="p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-tech-blue/20 border border-tech-blue/30 overflow-hidden">
            <img src={post.profiles?.avatar_url || `https://api.dicebear.com/7.x/bottts/svg?seed=${post.user_id}`} alt="Avatar" />
          </div>
          <div>
            <h4 className="font-bold text-sm">{post.profiles?.full_name}</h4>
            <p className="text-[10px] text-tech-blue/50 uppercase tracking-widest">{post.profiles?.role_type}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button className="p-2 rounded-full hover:bg-tech-blue/10 text-tech-blue/40 hover:text-tech-blue transition-colors">
            <Wrench size={18} />
          </button>
          <button onClick={onReport} className="p-2 rounded-full hover:bg-red-500/10 text-red-500/40 hover:text-red-500 transition-colors">
            <AlertCircle size={18} />
          </button>
        </div>
      </div>

      {post.media_url && (
        <div className="aspect-video bg-black/40 flex items-center justify-center border-y border-tech-blue/5">
          <img src={post.media_url} alt="Post content" className="max-h-full object-contain" />
        </div>
      )}

      <div className="p-4">
        <p className="text-sm text-white/90 leading-relaxed">{post.content}</p>
        <div className="flex items-center gap-6 mt-4 pt-4 border-t border-tech-blue/5">
          <button className="flex items-center gap-2 text-tech-blue/60 hover:text-tech-blue transition-colors">
            <Heart size={18} />
            <span className="text-xs">{post.likes_count || 0}</span>
          </button>
          <button className="flex items-center gap-2 text-tech-blue/60 hover:text-tech-blue transition-colors">
            <MessageSquare size={18} />
            <span className="text-xs">{post.comments_count || 0}</span>
          </button>
          <button className="flex items-center gap-2 text-tech-blue/60 hover:text-tech-blue transition-colors ml-auto">
            <Share2 size={18} />
          </button>
        </div>
      </div>
    </motion.div>
  );
}

function ProfileView({ profile, posts }: { profile: Profile, posts: Post[] }) {
  return (
    <div className="space-y-8">
      <div className="relative">
        <div className="h-48 rounded-3xl bg-gradient-to-r from-tech-blue/20 to-tech-blue/5 border border-tech-blue/10 overflow-hidden">
          <div className="absolute inset-0 opacity-20 circuit-bg" />
        </div>
        <div className="absolute -bottom-12 left-8 flex items-end gap-6">
          <div className="w-32 h-32 rounded-3xl bg-tech-dark border-4 border-tech-blue shadow-2xl overflow-hidden">
            <img src={profile.avatar_url || `https://api.dicebear.com/7.x/bottts/svg?seed=${profile.id}`} alt="Avatar" className="w-full h-full object-cover" />
          </div>
          <div className="pb-4">
            <h2 className="text-3xl font-bold">{profile.full_name}</h2>
            <p className="text-tech-blue uppercase tracking-widest text-xs font-bold">{profile.role_type}</p>
          </div>
        </div>
      </div>

      <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-1 space-y-6">
          <div className="glass-panel p-6 rounded-2xl border-tech-blue/20">
            <h3 className="text-xs uppercase tracking-widest text-tech-blue/60 mb-4 font-bold">Bio</h3>
            <p className="text-sm leading-relaxed">{profile.bio || "No bio yet."}</p>
          </div>
          <div className="glass-panel p-6 rounded-2xl border-tech-blue/20">
            <h3 className="text-xs uppercase tracking-widest text-tech-blue/60 mb-4 font-bold">Details</h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between"><span className="text-white/40">School:</span> <span>{profile.college || "N/A"}</span></div>
              <div className="flex flex-wrap gap-2 pt-2">
                {profile.industries.map(s => (
                  <span key={s} className="px-2 py-1 rounded-md bg-tech-blue/10 border border-tech-blue/20 text-[10px] text-tech-blue">{s}</span>
                ))}
              </div>
            </div>
          </div>
          <button className="w-full p-4 rounded-2xl border border-tech-blue/20 bg-tech-blue/5 hover:bg-tech-blue/10 flex items-center justify-center gap-3 transition-all">
            <FileText size={20} className="text-tech-blue" />
            <span className="font-bold text-sm">View Resume PDF</span>
          </button>
        </div>

        <div className="md:col-span-2 space-y-6">
          <h3 className="text-xl font-bold border-b border-tech-blue/10 pb-2">Posts</h3>
          {posts.length === 0 ? (
            <div className="text-center py-12 text-tech-blue/40 italic">No posts yet.</div>
          ) : (
            posts.map(post => <PostCard key={post.id} post={post} onReport={() => {}} />)
          )}
        </div>
      </div>
    </div>
  );
}

function MatchHistoryCard({ name, specialty, key }: { name: string, specialty: string, key?: string }) {
  return (
    <div className="glass-panel p-4 rounded-2xl border-tech-blue/10 flex items-center justify-between">
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 rounded-xl bg-tech-blue/20 border border-tech-blue/30 overflow-hidden">
          <img src={`https://api.dicebear.com/7.x/bottts/svg?seed=${name}`} alt="Avatar" />
        </div>
        <div>
          <h4 className="font-bold">{name}</h4>
          <p className="text-[10px] text-tech-blue/60 uppercase tracking-widest">{specialty}</p>
        </div>
      </div>
      <div className="flex gap-2">
        <button className="p-2 rounded-full bg-tech-blue/10 text-tech-blue hover:bg-tech-blue hover:text-white transition-all"><Wrench size={18} /></button>
        <button className="p-2 rounded-full bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white transition-all"><AlertCircle size={18} /></button>
      </div>
    </div>
  );
}

function ReportModal({ targetId, onClose }: { targetId: string, onClose: () => void }) {
  const categories = [
    "Spam or Advertising Abuse", "Scam, Fraud, or Impersonation", "Inappropriate Solicitation",
    "Harassment, Bullying, or Personal Attacks", "Hate Speech or Discrimination",
    "Misinformation or False Claims", "Intellectual Property Violation",
    "Confidential or Sensitive Information Disclosure", "Off-Topic or Low-Quality Content",
    "Impersonation of Platform or Known Entity", "Self-Harm, Suicide, or Extreme Content", "Other"
  ];

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        className="glass-panel p-8 rounded-3xl w-full max-w-lg border-red-500/20"
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold flex items-center gap-3 text-red-500">
            <AlertCircle /> Report Content
          </h2>
          <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition-colors"><X /></button>
        </div>
        <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-2">
          {categories.map(cat => (
            <button key={cat} className="w-full text-left p-3 rounded-xl border border-tech-blue/10 bg-black/20 hover:border-red-500/40 hover:bg-red-500/5 transition-all text-sm">
              {cat}
            </button>
          ))}
        </div>
        <div className="mt-6 flex gap-4">
          <button onClick={onClose} className="flex-1 p-3 rounded-full border border-tech-blue/20 hover:bg-tech-blue/10">Cancel</button>
          <button onClick={() => { alert("Report submitted. Our team will review it."); onClose(); }} className="flex-1 tech-button bg-red-600 hover:bg-red-700 shadow-red-500/20">Submit Report</button>
        </div>
      </motion.div>
    </div>
  );
}

function MatchModal({ onClose }: { onClose: () => void }) {
  const [matching, setMatching] = useState(false);
  const [matched, setMatched] = useState<any>(null);
  const [timer, setTimer] = useState(20);

  const startMatch = () => {
    setMatching(true);
    setTimeout(() => {
      setMatched({
        name: "August Role",
        specialty: "Electrician",
        bio: "I will help with electrical match & circuit analysis."
      });
      setMatching(false);
    }, 2000);
  };

  useEffect(() => {
    let interval: any;
    if (matched && timer > 0) {
      interval = setInterval(() => setTimer(t => t - 1), 1000);
    } else if (timer === 0) {
      setMatched(null);
      setTimer(20);
    }
    return () => clearInterval(interval);
  }, [matched, timer]);

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md">
      <motion.div 
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 50 }}
        className="glass-panel p-8 rounded-3xl w-full max-w-xl text-center relative overflow-hidden"
      >
        <button onClick={onClose} className="absolute top-4 right-4 p-2 hover:bg-white/10 rounded-full transition-colors"><X /></button>
        
        {!matched ? (
          <div className="space-y-8 py-8">
            <h2 className="text-3xl font-bold italic">Match with</h2>
            <div className="flex justify-center gap-4">
              <button className="px-6 py-2 rounded-full bg-red-500 font-bold shadow-lg shadow-red-500/20">Inventor</button>
              <button className="px-6 py-2 rounded-full bg-indigo-600 font-bold shadow-lg shadow-indigo-500/20">Start up</button>
              <button className="px-6 py-2 rounded-full bg-yellow-500 font-bold shadow-lg shadow-yellow-500/20">Investor</button>
            </div>
            <div className="py-12">
              {matching ? (
                <div className="flex flex-col items-center gap-4">
                  <Loader2 className="animate-spin text-tech-blue" size={64} />
                  <p className="text-tech-blue animate-pulse uppercase tracking-widest font-bold">Scanning for tech partners...</p>
                </div>
              ) : (
                <button 
                  onClick={startMatch}
                  className="w-32 h-32 rounded-full bg-tech-blue/20 border-4 border-tech-blue flex items-center justify-center text-tech-blue shadow-[0_0_40px_rgba(0,163,255,0.4)] hover:scale-110 transition-transform mx-auto"
                >
                  <img src="https://img.icons8.com/ios-filled/100/00a3ff/screw.png" className="w-16 h-16 invert" alt="Match" />
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="relative aspect-[3/4] rounded-2xl overflow-hidden border-2 border-tech-blue shadow-2xl">
              <img src="https://picsum.photos/seed/tech/600/800" className="w-full h-full object-cover" alt="Match" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
              <div className="absolute top-4 right-4 bg-red-600 px-4 py-1 rounded-full font-bold text-sm flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-white animate-pulse" />
                LIVE {timer}s
              </div>
              <div className="absolute bottom-6 left-6 text-left">
                <h3 className="text-2xl font-bold">{matched.name}</h3>
                <p className="text-tech-blue uppercase tracking-widest text-xs font-bold">{matched.specialty}</p>
                <p className="text-sm text-white/70 mt-2 max-w-xs">{matched.bio}</p>
              </div>
            </div>
            <div className="flex justify-center gap-8">
              <button className="w-16 h-16 rounded-full bg-red-500 flex items-center justify-center shadow-lg shadow-red-500/40 hover:scale-110 transition-transform">
                <img src="https://img.icons8.com/ios-filled/50/ffffff/phone.png" className="w-8 h-8 rotate-[135deg]" alt="End" />
              </button>
              <button className="w-16 h-16 rounded-full bg-green-500 flex items-center justify-center shadow-lg shadow-green-500/40 hover:scale-110 transition-transform">
                <img src="https://img.icons8.com/ios-filled/50/ffffff/phone.png" className="w-8 h-8" alt="Accept" />
              </button>
              <button className="w-16 h-16 rounded-full bg-tech-blue flex items-center justify-center shadow-lg shadow-tech-blue/40 hover:scale-110 transition-transform">
                <Wrench className="text-white" size={32} />
              </button>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}
