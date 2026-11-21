import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useApp } from '../context/AppContext';
import { fadeInDown } from '../animations/variants';
import { COLLEGES } from '../data/colleges';

export default function AuthPage() {
  const { login, ssoLogin, register, institutionalRegister, demoUsers, demoLogin } = useApp();
  const [mode, setMode] = useState('login');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [studentId, setStudentId] = useState('');
  const [collegeId, setCollegeId] = useState('sdmit_ujire');

  // Institutional Staff Modal state
  const [showStaffModal, setShowStaffModal] = useState(false);
  const [staffCollegeId, setStaffCollegeId] = useState('sdmit_ujire');
  const [staffName, setStaffName] = useState('');
  const [staffEmail, setStaffEmail] = useState('');
  const [staffId, setStaffId] = useState('');
  const [staffDesignation, setStaffDesignation] = useState('Campus Faculty / Staff');
  const [staffPassword, setStaffPassword] = useState('');
  const [isStaffSubmitting, setIsStaffSubmitting] = useState(false);

  const handleDemoLogin = async (role) => {
    const user = demoUsers.find(u => u.role === role);
    if (user) {
      if (demoLogin) { await demoLogin(role); } else { await login(user.email, ''); }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (mode === 'login') {
      await login(email, password);
    } else if (mode === 'register') {
      await register(name, email, password, studentId, collegeId);
    }
  };

  const handleStaffSubmit = async (e) => {
    e.preventDefault();
    setIsStaffSubmitting(true);
    try {
      const ok = await institutionalRegister({
        name: staffName,
        email: staffEmail,
        password: staffPassword,
        staffId: staffId,
        designation: staffDesignation,
        collegeId: staffCollegeId
      });
      if (ok) {
        setShowStaffModal(false);
      }
    } finally {
      setIsStaffSubmitting(false);
    }
  };

  const selectedCollegeObj = COLLEGES.find(c => c.id === collegeId) || COLLEGES[0];
  const selectedStaffCollegeObj = COLLEGES.find(c => c.id === staffCollegeId) || COLLEGES[0];

  return (
    <div className="min-h-screen bg-dark-base flex flex-col items-center justify-center relative overflow-hidden px-4 py-8">
      {/* Campus Background Image with Dark Overlay */}
      <div 
        className="fixed inset-0 z-0 pointer-events-none bg-cover bg-center bg-no-repeat"
        style={{ 
          backgroundImage: `url('/campus-bg.png')`,
          backgroundAttachment: 'fixed',
        }}
      >
        <div className="absolute inset-0 bg-[#070b14]/80 backdrop-blur-[1px] bg-gradient-to-b from-[#0f172a]/90 via-[#070b14]/75 to-[#0b1120]/95" />
      </div>

      {/* Ambient background glows */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-[10%] -left-[10%] w-[50vw] h-[50vw] rounded-full bg-neon-purple/10 blur-[120px]" />
        <div className="absolute top-[40%] -right-[15%] w-[60vw] h-[60vw] rounded-full bg-neon-cyan/10 blur-[140px]" />
      </div>

      <motion.div
        {...fadeInDown}
        className="w-full max-w-md glass-panel p-8 space-y-8 flex flex-col items-center text-center relative z-10 overflow-hidden"
      >
        {/* Glow decoration */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-1/2 bg-neon-cyan/20 blur-[80px] pointer-events-none" />

        <div className="z-10 relative space-y-4">
          <div className="mx-auto w-16 h-16 rounded-2xl bg-gradient-to-br from-neon-cyan/20 to-neon-purple/20 border border-neon-cyan/30 flex items-center justify-center">
            <span className="text-neon-cyan font-bold text-3xl" style={{ fontFamily: 'JetBrains Mono, monospace' }}>U</span>
          </div>
          <div>
            <h1 className="text-3xl font-extrabold text-white tracking-tight">
              {mode === 'login' && 'Welcome Back'}
              {mode === 'register' && 'Create Account'}
              {mode === 'dev' && 'Developer Mode'}
            </h1>
            <p className="text-white/50 text-sm mt-2">
              {mode === 'dev' ? 'Select a demo user to sign in' : 'Sign in to UniRetrieve lost & found'}
            </p>
          </div>
        </div>

        <div className="w-full z-10 relative flex gap-2 p-1 bg-white/5 border border-white/10 rounded-lg mb-4">
          <button
            onClick={() => setMode('login')}
            className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition-colors ${mode === 'login' ? 'bg-white/10 text-white' : 'text-white/40 hover:text-white/70'}`}
          >
            Sign In
          </button>
          <button
            onClick={() => setMode('register')}
            className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition-colors ${mode === 'register' ? 'bg-white/10 text-white' : 'text-white/40 hover:text-white/70'}`}
          >
            Register
          </button>
          <button
            onClick={() => setMode('dev')}
            className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition-colors ${mode === 'dev' ? 'bg-white/10 text-white' : 'text-white/40 hover:text-white/70'}`}
          >
            Dev Mode
          </button>
        </div>

        <div className="w-full z-10 relative">
          <AnimatePresence mode="wait">
            {mode === 'dev' ? (
              <motion.div
                key="dev"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="bg-white/5 border border-white/10 rounded-xl p-4 text-left"
              >
                <div className="space-y-3">
                  <button
                    onClick={() => handleDemoLogin('admin')}
                    className="w-full glass-card hover:bg-neon-purple/20 border-neon-purple/30 hover:border-neon-purple/60 text-left px-4 py-3 transition-all flex items-center justify-between group"
                  >
                    <div>
                      <p className="text-sm font-bold text-white group-hover:text-neon-purple transition-colors">Login as Admin</p>
                      <p className="text-xs text-white/40">Hamsaveeni (Campus Faculty - SDMIT Ujire)</p>
                    </div>
                    <span className="text-neon-purple/50 group-hover:text-neon-purple">→</span>
                  </button>

                  <button
                    onClick={() => handleDemoLogin('user')}
                    className="w-full glass-card hover:bg-neon-cyan/20 border-neon-cyan/30 hover:border-neon-cyan/60 text-left px-4 py-3 transition-all flex items-center justify-between group"
                  >
                    <div>
                      <p className="text-sm font-bold text-white group-hover:text-neon-cyan transition-colors">Login as Reporter</p>
                      <p className="text-xs text-white/40">Anush Kumar (Student - SDMIT Ujire)</p>
                    </div>
                    <span className="text-neon-cyan/50 group-hover:text-neon-cyan">→</span>
                  </button>
                </div>
              </motion.div>
            ) : (
              <motion.form
                key="auth"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                onSubmit={handleSubmit}
                className="space-y-4 text-left"
              >
                {mode === 'register' && (
                  <>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-white/60">Full Name</label>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Enter your name"
                        className="w-full bg-black/30 border border-white/10 rounded-lg px-4 py-2.5 text-sm text-white placeholder-white/30 focus:outline-none focus:border-neon-cyan/50 transition-colors"
                      />
                    </div>
                    
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-white/60">College / Institute</label>
                      <select
                        value={collegeId}
                        onChange={(e) => setCollegeId(e.target.value)}
                        className="w-full bg-[#0b1120] border border-white/10 rounded-lg px-3 py-2.5 text-xs sm:text-sm text-white focus:outline-none focus:border-neon-cyan/50 transition-colors"
                      >
                        {COLLEGES.map((c) => (
                          <option key={c.id} value={c.id} className="bg-[#0b1120] text-white">
                            {c.shortName}
                          </option>
                        ))}
                      </select>
                      <p className="text-[10px] text-neon-cyan/70 mt-1 flex items-center gap-1">
                        <span>📍</span> {selectedCollegeObj.location.label}
                      </p>
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-white/60">Student ID / USN</label>
                      <input
                        type="text"
                        required
                        value={studentId}
                        onChange={(e) => setStudentId(e.target.value)}
                        placeholder="e.g. 4SU23CS001"
                        className="w-full bg-black/30 border border-white/10 rounded-lg px-4 py-2.5 text-sm text-white placeholder-white/30 focus:outline-none focus:border-neon-cyan/50 transition-colors"
                      />
                    </div>
                  </>
                )}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-white/60">Email Address</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@university.edu"
                    className="w-full bg-black/30 border border-white/10 rounded-lg px-4 py-2.5 text-sm text-white placeholder-white/30 focus:outline-none focus:border-neon-cyan/50 transition-colors"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-white/60">Password</label>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-black/30 border border-white/10 rounded-lg px-4 py-2.5 text-sm text-white placeholder-white/30 focus:outline-none focus:border-neon-cyan/50 transition-colors"
                  />
                </div>

                {mode === 'login' && (
                  <div className="flex justify-end">
                    <button type="button" className="text-xs text-neon-cyan/70 hover:text-neon-cyan transition-colors">
                      Forgot Password?
                    </button>
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full mt-2 bg-gradient-to-r from-neon-cyan/80 to-neon-purple/80 hover:from-neon-cyan hover:to-neon-purple text-white font-bold py-3 px-4 rounded-lg transition-all transform hover:scale-[1.02] active:scale-[0.98] shadow-[0_0_15px_rgba(0,240,255,0.3)] hover:shadow-[0_0_25px_rgba(0,240,255,0.5)]"
                >
                  {mode === 'login' ? 'Sign In' : 'Create Student Account'}
                </button>

                <div className="relative my-4 flex items-center justify-center">
                  <div className="border-t border-white/10 w-full" />
                  <span className="bg-[#0b1120] px-3 text-[10px] font-mono uppercase tracking-wider text-white/40 absolute">
                    or institutional identity
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setShowStaffModal(true)}
                  className="w-full flex items-center justify-center gap-2.5 py-2.5 px-4 rounded-lg bg-white/5 border border-amber-500/30 hover:border-amber-500/60 hover:bg-amber-500/10 text-white text-xs font-bold transition-all group shadow-[0_0_12px_rgba(245,158,11,0.15)]"
                >
                  <span className="text-amber-400 text-sm">🎓</span>
                  <span className="group-hover:text-amber-300">Sign in with University ERP (SAML / OAuth)</span>
                </button>
              </motion.form>
            )}
          </AnimatePresence>
        </div>

        <div className="text-xs text-white/30 z-10 relative pt-4">
          By continuing, you agree to UniRetrieve's Terms of Service and Privacy Policy.
        </div>
      </motion.div>

      {/* Institutional Staff / Admin Registration Modal */}
      <AnimatePresence>
        {showStaffModal && (
          <div 
            onClick={() => setShowStaffModal(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-fade-in"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              onClick={(e) => e.stopPropagation()}
              className="glass-panel border-amber-500/40 bg-[#0d1527] max-w-lg w-full p-6 sm:p-8 rounded-2xl shadow-[0_0_40px_rgba(245,158,11,0.2)] text-left relative overflow-hidden"
            >
              <div className="flex items-start justify-between border-b border-white/10 pb-4 mb-5">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xl">🎓</span>
                    <h2 className="text-lg font-bold text-white">Institutional Staff & College Admin</h2>
                  </div>
                  <p className="text-xs text-white/60 mt-1">
                    Designated faculty or campus security staff registration. Configures college-level administrator privileges.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowStaffModal(false)}
                  className="text-white/40 hover:text-white text-lg p-1 transition-colors"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleStaffSubmit} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-white/70">Select Institution / College</label>
                  <select
                    value={staffCollegeId}
                    onChange={(e) => setStaffCollegeId(e.target.value)}
                    className="w-full bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                  >
                    {COLLEGES.map((c) => (
                      <option key={c.id} value={c.id} className="bg-[#0b1120] text-white">
                        {c.name}
                      </option>
                    ))}
                  </select>
                  <p className="text-[10px] text-amber-300/80">
                    📍 {selectedStaffCollegeObj.location.label}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-white/70">Staff Full Name</label>
                    <input
                      type="text"
                      required
                      value={staffName}
                      onChange={(e) => setStaffName(e.target.value)}
                      placeholder="e.g. Prof. Shreyans Sugga"
                      className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-xs text-white placeholder-white/30 focus:outline-none focus:border-amber-400"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-white/70">Staff / Employee ID</label>
                    <input
                      type="text"
                      required
                      value={staffId}
                      onChange={(e) => setStaffId(e.target.value)}
                      placeholder="e.g. SDMIT-CS-01"
                      className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-xs text-white placeholder-white/30 focus:outline-none focus:border-amber-400"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-white/70">Designation / Role</label>
                  <input
                    type="text"
                    required
                    value={staffDesignation}
                    onChange={(e) => setStaffDesignation(e.target.value)}
                    placeholder="e.g. Assistant Professor / Security Admin"
                    className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-xs text-white placeholder-white/30 focus:outline-none focus:border-amber-400"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-white/70">Official Institutional Email</label>
                    <input
                      type="email"
                      required
                      value={staffEmail}
                      onChange={(e) => setStaffEmail(e.target.value)}
                      placeholder={`staff@${selectedStaffCollegeObj.domain}`}
                      className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-xs text-white placeholder-white/30 focus:outline-none focus:border-amber-400"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-white/70">Password</label>
                    <input
                      type="password"
                      required
                      value={staffPassword}
                      onChange={(e) => setStaffPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-xs text-white placeholder-white/30 focus:outline-none focus:border-amber-400"
                    />
                  </div>
                </div>

                <div className="pt-2 flex flex-col sm:flex-row gap-2">
                  <button
                    type="submit"
                    disabled={isStaffSubmitting}
                    className="flex-1 py-2.5 px-4 rounded-lg bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-black font-bold text-xs transition-all shadow-[0_0_15px_rgba(245,158,11,0.3)] disabled:opacity-50"
                  >
                    {isStaffSubmitting ? 'Registering...' : 'Register as College Admin'}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setShowStaffModal(false);
                      ssoLogin('security@univ.edu');
                    }}
                    className="py-2.5 px-4 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 text-white text-xs font-semibold transition-colors"
                  >
                    Quick SSO Demo Login
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
