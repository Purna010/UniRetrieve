import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { COLLEGES } from '../data/colleges';
import ItemCard from '../components/items/ItemCard';
import { fadeInUp, staggerContainer, staggerItem } from '../animations/variants';

const FAQS = [
  {
    id: 1,
    category: 'AI Matching',
    question: 'How does the AI image matching algorithm work?',
    answer: 'UniRetrieve uses deep convolutional neural networks and YOLOv5 to extract visual feature embeddings from uploaded photos. It analyzes contours, textures, brand logos, colors, and dimensional ratios to cross-reference lost and found entries, recognizing items accurately even from varying angles and lighting.'
  },
  {
    id: 2,
    category: 'Student ID OCR',
    question: 'What happens if an ID card, student badge, or ATM card is found?',
    answer: 'Our integrated OCR (Optical Character Recognition) engine reads text on cards, detecting Student USN/Roll Numbers, names, and academic departments. It automatically matches against campus records and flags the owner for immediate alerts.'
  },
  {
    id: 3,
    category: 'Student Privacy',
    question: 'Is my personal phone number or email address shared publicly?',
    answer: 'Never. Contact details remain strictly private. All initial communication and coordination happen exclusively through UniRetrieve’s authenticated, encrypted in-app messaging system.'
  },
  {
    id: 4,
    category: 'Campus Handover',
    question: 'Where should found items be dropped off or claimed on campus?',
    answer: 'Finders can coordinate directly with the verified owner via chat, or deposit the item at the Campus Central Security Office (Admin Block Ground Floor). Campus security staff log official custody into the system.'
  },
  {
    id: 5,
    category: 'Verification Proof',
    question: 'How do I prove ownership of a lost item?',
    answer: 'Owners can verify by unlocking electronic devices in front of the finder/security officer, describing unique markings, stickers, or serial numbers, or presenting their matching student ID badge.'
  },
  {
    id: 6,
    category: 'Campus Access',
    question: 'Is UniRetrieve free for all campus students and faculty?',
    answer: 'Yes! UniRetrieve is 100% free and accessible to all enrolled students, faculty members, researchers, and campus staff across all participating institutions.'
  }
];

const STEPS = [
  {
    num: '01',
    title: 'Snap & Report',
    icon: '📸',
    tag: 'Quick Upload',
    desc: 'Take a photo of the lost or found item. Tag the campus location (Library, Canteen, Mechanical Block, etc.) and add key specs.'
  },
  {
    num: '02',
    title: 'AI Scan & OCR',
    icon: '⚡',
    tag: 'Neural Matching',
    desc: 'Our neural vision model generates image embeddings while OCR automatically reads student IDs, USNs, and identifying text.'
  },
  {
    num: '03',
    title: 'Instant Match Alert',
    icon: '🎯',
    tag: 'Confidence Score',
    desc: 'When high similarity is detected between lost and found reports, both parties receive instant notification alerts.'
  },
  {
    num: '04',
    title: 'Chat & Handover',
    icon: '🤝',
    tag: 'Safe Claim',
    desc: 'Connect through private chat, verify ownership with security checks, and arrange safe handover at the campus security desk.'
  }
];

export default function LandingPage() {
  const { currentUser, items, logout } = useApp();
  const navigate = useNavigate();

  const [activeFaq, setActiveFaq] = useState(1);
  const [faqCategory, setFaqCategory] = useState('All');
  const [faqSearch, setFaqSearch] = useState('');

  const faqCategories = ['All', 'AI Matching', 'Student ID OCR', 'Student Privacy', 'Campus Handover', 'Verification Proof', 'Campus Access'];

  const filteredFaqs = FAQS.filter(f => {
    const matchCat = faqCategory === 'All' || f.category === faqCategory;
    const matchSearch = !faqSearch ||
      f.question.toLowerCase().includes(faqSearch.toLowerCase()) ||
      f.answer.toLowerCase().includes(faqSearch.toLowerCase());
    return matchCat && matchSearch;
  });

  const scrollTo = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-dark-base text-white flex flex-col selection:bg-amber-500/30 selection:text-amber-400">
      {/* ========================================================
          TOP NAVIGATION BAR
          ======================================================== */}
      <header className="sticky top-0 z-50 w-full backdrop-blur-2xl bg-dark-base/80 border-b border-white/10">
        <div className="h-0.5 w-full bg-gradient-to-r from-amber-500 via-white to-amber-500 shadow-[0_0_12px_rgba(245,158,11,0.5)]" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/40 flex items-center justify-center group-hover:border-amber-400 transition-all shadow-[0_0_12px_rgba(245,158,11,0.25)]">
              <span className="text-amber-400 font-bold text-lg font-mono">U</span>
            </div>
            <div className="flex items-baseline">
              <span className="font-bold text-white text-lg tracking-tight">Uni</span>
              <span className="font-bold text-amber-400 text-lg tracking-tight text-glow-amber">Retrieve</span>
            </div>
          </Link>

          {/* Nav Links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-white/70">
            <button onClick={() => scrollTo('hero-section')} className="hover:text-amber-400 transition-colors">
              Overview
            </button>
            <button onClick={() => scrollTo('how-it-works')} className="hover:text-amber-400 transition-colors">
              How It Works
            </button>
            <button onClick={() => scrollTo('features-section')} className="hover:text-amber-400 transition-colors">
              Platform Features
            </button>
            <button onClick={() => scrollTo('recent-items')} className="hover:text-amber-400 transition-colors">
              Active Reports
            </button>
            <button onClick={() => scrollTo('campus-network')} className="hover:text-amber-400 transition-colors">
              Campus Network
            </button>
            <button onClick={() => scrollTo('faq-section')} className="hover:text-amber-400 transition-colors">
              FAQ
            </button>
          </nav>

          {/* Action CTAs */}
          <div className="flex items-center gap-3">
            {currentUser ? (
              <div className="flex items-center gap-3">
                <Link
                  to={currentUser.role === 'admin' ? '/admin' : '/'}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-black bg-amber-500 hover:bg-amber-400 transition-all shadow-[0_0_15px_rgba(245,158,11,0.35)] flex items-center gap-1.5"
                >
                  <span>Dashboard</span>
                  <span>→</span>
                </Link>
                <button
                  onClick={logout}
                  className="text-xs text-white/50 hover:text-white px-2 py-1"
                >
                  Log out
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/auth"
                  className="px-4 py-2 rounded-xl text-xs font-bold text-white glass-card border-white/20 hover:border-amber-400 hover:text-amber-400 transition-all"
                >
                  Sign In
                </Link>
                <Link
                  to="/auth"
                  className="px-4 py-2 rounded-xl text-xs font-bold text-black bg-amber-500 hover:bg-amber-400 transition-all shadow-[0_0_15px_rgba(245,158,11,0.35)]"
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Content Body */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 py-8 sm:py-12 space-y-16">
        {/* ========================================================
            HERO SECTION (From HomePage)
            ======================================================== */}
        <section id="hero-section" className="relative overflow-hidden rounded-3xl glass-panel p-8 sm:p-14 border border-white/10 shadow-2xl">
          {/* Ambient Amber Glows */}
          <div className="absolute top-0 right-0 w-[32rem] h-[32rem] bg-amber-500/10 rounded-full blur-[130px] pointer-events-none" />
          <div className="absolute -bottom-10 left-10 w-80 h-80 bg-amber-500/5 rounded-full blur-[100px] pointer-events-none" />

          <div className="relative z-10 space-y-6 max-w-4xl">
            {/* Badges Strip */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 drop-shadow-md backdrop-blur-md flex items-center gap-1.5">
                <span>✦</span> AI-Powered Visual Matching
              </span>
              <span className="text-xs font-semibold px-3 py-1 rounded-full bg-white/10 border border-white/20 text-white drop-shadow-md backdrop-blur-md flex items-center gap-1.5">
                <span>⛓</span> Blockchain Handover Ledger
              </span>
              <span className="text-xs font-semibold px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 drop-shadow-md backdrop-blur-md flex items-center gap-1.5">
                <span>🏛</span> Campus-Wide Network
              </span>
            </div>

            {/* Heading */}
            <div className="space-y-4">
              <h1 className="text-4xl sm:text-6xl font-black text-white leading-tight tracking-tight">
                Lost Something On Campus? <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-white to-amber-400 text-glow-amber">
                  We'll Find It Fast.
                </span>
              </h1>
              <p className="text-white/70 text-base sm:text-lg leading-relaxed max-w-2xl font-normal">
                UniRetrieve integrates computer vision image embeddings, optical character recognition for student IDs, and campus-wide coordination to reunite lost belongings with their rightful owners.
              </p>
            </div>

            {/* Action Buttons */}
            <div className="pt-2 flex flex-wrap items-center gap-3.5">
              <Link
                to={currentUser ? "/report" : "/auth"}
                className="px-6 py-3.5 rounded-xl font-bold text-sm text-black bg-amber-500 hover:bg-amber-400 transition-all shadow-[0_0_20px_rgba(245,158,11,0.4)] flex items-center gap-2 transform hover:-translate-y-0.5"
              >
                <span>＋</span>
                <span>Report Lost / Found</span>
              </Link>

              <Link
                to="/items"
                className="px-6 py-3.5 rounded-xl font-bold text-sm text-white glass-card border-white/20 hover:border-amber-400 hover:text-amber-400 transition-all flex items-center gap-2 transform hover:-translate-y-0.5"
              >
                <span>🔍</span>
                <span>Browse All Reports</span>
              </Link>

              <button
                onClick={() => scrollTo('how-it-works')}
                className="px-5 py-3.5 rounded-xl font-semibold text-sm text-white/70 hover:text-white transition-all flex items-center gap-1.5"
              >
                <span>📖</span>
                <span>How It Works ↓</span>
              </button>
            </div>
          </div>
        </section>

        {/* ========================================================
            QUICK METRICS BAR (From HomePage)
            ======================================================== */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="glass-panel p-5 border border-white/10 rounded-2xl text-center space-y-1 hover:border-amber-500/30 transition-colors">
            <p className="text-2xl sm:text-3xl font-black text-amber-400 font-mono">&lt; 2.5s</p>
            <p className="text-xs font-semibold text-white">AI Visual Match Speed</p>
            <p className="text-[11px] text-white/40">Real-time vector search</p>
          </div>

          <div className="glass-panel p-5 border border-white/10 rounded-2xl text-center space-y-1 hover:border-amber-500/30 transition-colors">
            <p className="text-2xl sm:text-3xl font-black text-white font-mono">98.4%</p>
            <p className="text-xs font-semibold text-white">Student ID OCR Accuracy</p>
            <p className="text-[11px] text-white/40">USN & Roll No detection</p>
          </div>

          <div className="glass-panel p-5 border border-white/10 rounded-2xl text-center space-y-1 hover:border-amber-500/30 transition-colors">
            <p className="text-2xl sm:text-3xl font-black text-amber-400 font-mono">100%</p>
            <p className="text-xs font-semibold text-white">Encrypted Private Chat</p>
            <p className="text-[11px] text-white/40">No personal numbers leaked</p>
          </div>

          <div className="glass-panel p-5 border border-white/10 rounded-2xl text-center space-y-1 hover:border-amber-500/30 transition-colors">
            <p className="text-2xl sm:text-3xl font-black text-white font-mono">On-Chain</p>
            <p className="text-xs font-semibold text-white">Blockchain Verified</p>
            <p className="text-[11px] text-white/40">Official tamper-proof custody</p>
          </div>
        </div>

        {/* ========================================================
            PARTICIPATING CAMPUS NETWORK
            ======================================================== */}
        <section id="campus-network" className="space-y-4">
          <div className="text-center space-y-1">
            <span className="text-[11px] font-mono font-bold text-amber-400 uppercase tracking-widest">
              Integrated Campus Network
            </span>
            <h3 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
              Adopted Across Karnataka Engineering Institutions
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-2">
            {COLLEGES.map((c) => (
              <div
                key={c.id}
                className="p-4 rounded-xl glass-card border border-white/10 flex items-center justify-between hover:border-amber-500/40 transition-colors"
              >
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-white">{c.shortName}</span>
                  </div>
                  <p className="text-[10px] text-white/50 truncate max-w-[220px]">
                    📍 {c.location.label}
                  </p>
                </div>
                <span className="text-[10px] font-mono text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20 font-bold">
                  Active Node
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* ========================================================
            HOW IT WORKS (4-Step Process from HomeInfoCards)
            ======================================================== */}
        <section id="how-it-works" className="space-y-8 scroll-mt-20">
          <div className="glass-panel p-6 sm:p-8 border border-white/10 rounded-3xl flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1.5">
                <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
                <span className="text-xs font-semibold text-amber-400 uppercase font-mono tracking-wider">
                  The Recovery Workflow
                </span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                How UniRetrieve <span className="text-amber-400">Works For You</span>
              </h2>
              <p className="text-xs sm:text-sm text-white/60 mt-1 max-w-xl">
                Simple, automated 4-step process from taking a photo of a misplaced belonging to safe verified physical handover.
              </p>
            </div>

            <Link
              to={currentUser ? "/report" : "/auth"}
              className="px-5 py-2.5 rounded-xl font-bold text-xs text-black bg-amber-500 hover:bg-amber-400 transition-all shadow-[0_0_15px_rgba(245,158,11,0.3)] self-start md:self-center"
            >
              Start A Report →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {STEPS.map((s) => (
              <div
                key={s.num}
                className="glass-panel border-white/10 p-6 rounded-2xl flex flex-col justify-between space-y-4 hover:border-amber-500/40 transition-all hover:-translate-y-1 shadow-lg relative overflow-hidden"
              >
                <div className="flex items-center justify-between">
                  <span className="text-3xl font-black font-mono text-amber-400">{s.num}</span>
                  <span className="text-2xl p-2 rounded-xl bg-white/5 border border-white/10">{s.icon}</span>
                </div>

                <div className="space-y-2">
                  <span className="text-[10px] font-mono font-bold uppercase text-amber-400/80 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
                    {s.tag}
                  </span>
                  <h4 className="text-base font-bold text-white tracking-tight">{s.title}</h4>
                  <p className="text-xs text-white/60 leading-relaxed">{s.desc}</p>
                </div>

                <div className="w-full h-1 bg-gradient-to-r from-amber-500 to-transparent rounded-full opacity-40" />
              </div>
            ))}
          </div>
        </section>

        {/* ========================================================
            PLATFORM CAPABILITIES & FEATURES (From HomeInfoCards)
            ======================================================== */}
        <section id="features-section" className="space-y-6 scroll-mt-20">
          <div className="text-center space-y-2 max-w-2xl mx-auto">
            <span className="text-xs font-mono font-bold text-amber-400 uppercase tracking-widest">
              Core Capabilities
            </span>
            <h2 className="text-3xl font-extrabold text-white tracking-tight">
              Engineered For Modern Campus Safety
            </h2>
            <p className="text-xs sm:text-sm text-white/60 leading-relaxed">
              Replacing fragmented WhatsApp groups and paper bulletin boards with machine-verified ownership.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-5 rounded-2xl glass-panel border border-white/10 hover:border-amber-500/40 transition-all space-y-2.5">
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-xl text-amber-400">
                🤖
              </div>
              <h4 className="text-sm font-bold text-white">YOLOv5 Multi-Angle AI</h4>
              <p className="text-xs text-white/60 leading-relaxed">
                Extracts multi-dimensional visual embeddings across photos to recognize items, dominant colors, and geometric aspect ratios.
              </p>
            </div>

            <div className="p-5 rounded-2xl glass-panel border border-white/10 hover:border-amber-500/40 transition-all space-y-2.5">
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-xl text-amber-400">
                📝
              </div>
              <h4 className="text-sm font-bold text-white">Student ID OCR Engine</h4>
              <p className="text-xs text-white/60 leading-relaxed">
                Optical character extraction automatically detects University Seat Numbers (USN), student roll codes, and academic departments.
              </p>
            </div>

            <div className="p-5 rounded-2xl glass-panel border border-white/10 hover:border-amber-500/40 transition-all space-y-2.5">
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-xl text-amber-400">
                ⛓️
              </div>
              <h4 className="text-sm font-bold text-white">Ethereum Sepolia Ledger</h4>
              <p className="text-xs text-white/60 leading-relaxed">
                Immutable blockchain transaction hashes anchor custody transitions, preventing disputed claims for high-value belongings.
              </p>
            </div>

            <div className="p-5 rounded-2xl glass-panel border border-white/10 hover:border-amber-500/40 transition-all space-y-2.5">
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-xl text-amber-400">
                💬
              </div>
              <h4 className="text-sm font-bold text-white">Zero-Leak Private Chat</h4>
              <p className="text-xs text-white/60 leading-relaxed">
                Communicate directly and safely inside the application without ever exposing personal phone numbers or private email addresses.
              </p>
            </div>
          </div>
        </section>

        {/* ========================================================
            ACTIVE CAMPUS REPORTS PREVIEW (From HomePage)
            ======================================================== */}
        <section id="recent-items" className="space-y-6 scroll-mt-20">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
                <span className="text-xs font-semibold text-amber-400 uppercase tracking-wider font-mono">
                  Live Campus Activity
                </span>
              </div>
              <h3 className="text-2xl font-bold text-white tracking-tight">
                Recently Reported Items <span className="text-amber-400">({Math.min(items?.length || 0, 4)} Shown)</span>
              </h3>
              <p className="text-xs text-white/60">
                Check if your item is already reported on campus.
              </p>
            </div>

            <Link
              to="/items"
              className="px-4 py-2 rounded-xl text-xs font-semibold text-white glass-card border-white/20 hover:border-amber-400 hover:text-amber-400 transition-all self-start sm:self-center"
            >
              Browse All Items →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {(items || []).slice(0, 4).map((item) => (
              <ItemCard key={item.id} item={item} />
            ))}
          </div>
        </section>

        {/* ========================================================
            CAMPUS FAQS ACCORDION (From HomeInfoCards)
            ======================================================== */}
        <section id="faq-section" className="space-y-6 max-w-4xl mx-auto scroll-mt-20">
          <div className="text-center space-y-2">
            <span className="text-xs font-mono font-bold text-amber-400 uppercase tracking-widest">
              Have Questions?
            </span>
            <h3 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Frequently Asked Questions
            </h3>
            <p className="text-xs sm:text-sm text-white/60">
              Clear answers on verification checks, privacy protocols, and campus drop-off desks.
            </p>
          </div>

          {/* Category Filter Chips */}
          <div className="flex flex-wrap items-center justify-center gap-1.5 pt-2">
            {faqCategories.map((cat) => (
              <button
                key={cat}
                onClick={() => setFaqCategory(cat)}
                className={`px-3 py-1 rounded-full text-xs font-semibold transition-all border ${
                  faqCategory === cat
                    ? 'border-amber-500 bg-amber-500/15 text-amber-400 shadow-[0_0_12px_rgba(245,158,11,0.25)]'
                    : 'border-white/10 text-white/50 hover:bg-white/5 hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Search Input */}
          <div className="relative">
            <input
              type="text"
              value={faqSearch}
              onChange={(e) => setFaqSearch(e.target.value)}
              placeholder="Search frequently asked questions..."
              className="glass-input text-xs sm:text-sm pl-4 pr-10 py-3"
            />
            {faqSearch && (
              <button
                onClick={() => setFaqSearch('')}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-white/40 hover:text-white"
              >
                ✕
              </button>
            )}
          </div>

          {/* Accordion Items */}
          <div className="space-y-3">
            {filteredFaqs.map((faq) => {
              const isOpen = activeFaq === faq.id;
              return (
                <div
                  key={faq.id}
                  className="rounded-2xl glass-panel border border-white/10 overflow-hidden transition-all hover:border-amber-500/30"
                >
                  <button
                    onClick={() => setActiveFaq(isOpen ? null : faq.id)}
                    className="w-full p-4 sm:p-5 text-left flex items-center justify-between gap-4 hover:bg-white/5 transition-colors"
                  >
                    <div className="space-y-1">
                      <span className="text-[10px] font-mono font-bold text-amber-400 uppercase tracking-wider block">
                        {faq.category}
                      </span>
                      <span className="text-sm sm:text-base font-bold text-white tracking-tight">
                        {faq.question}
                      </span>
                    </div>
                    <span className={`text-lg font-mono text-amber-400 transition-transform duration-300 ${isOpen ? 'rotate-45' : ''}`}>
                      ＋
                    </span>
                  </button>

                  <AnimatePresence>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden"
                      >
                        <div className="px-5 pb-5 text-xs sm:text-sm text-white/70 leading-relaxed border-t border-white/5 pt-3">
                          {faq.answer}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </section>

        {/* ========================================================
            BOTTOM CTA BANNER (From HomePage)
            ======================================================== */}
        <section className="glass-panel p-8 sm:p-12 border border-white/10 rounded-3xl flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden shadow-2xl">
          <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/10 rounded-full blur-[80px] pointer-events-none" />

          <div className="space-y-2 text-center md:text-left z-10">
            <h3 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Ready to reunite with your belongings?
            </h3>
            <p className="text-xs sm:text-sm text-white/60 max-w-xl">
              Whether you misplaced an item in the labs or picked up a lost card in the canteen, UniRetrieve ensures swift, verified return.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 z-10">
            <Link
              to={currentUser ? "/report" : "/auth"}
              className="px-6 py-3.5 rounded-xl font-bold text-xs text-black bg-amber-500 hover:bg-amber-400 transition-all shadow-[0_0_15px_rgba(245,158,11,0.35)]"
            >
              Report An Item
            </Link>
            <Link
              to="/items"
              className="px-6 py-3.5 rounded-xl font-semibold text-xs text-white glass-card border-white/20 hover:border-amber-400 hover:text-amber-400 transition-all"
            >
              Browse Active Reports
            </Link>
          </div>
        </section>
      </main>

      {/* ========================================================
          FOOTER
          ======================================================== */}
      <footer className="border-t border-white/10 py-8 bg-dark-base/90 text-center text-xs text-white/40 space-y-2">
        <p className="flex items-center justify-center gap-2">
          <span>UniRetrieve © {new Date().getFullYear()}</span>
          <span>•</span>
          <span className="text-amber-400 font-medium">Autonomous Campus Lost & Found Protocol</span>
        </p>
        <p className="text-[11px] text-white/30">
          Secured with YOLOv5 Neural Embeddings & Ethereum Sepolia Testnet Ledger
        </p>
      </footer>
    </div>
  );
}
