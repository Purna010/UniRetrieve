import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useApp } from '../context/AppContext';
import StatCard from '../components/dashboard/StatCard';
import HeatmapWidget from '../components/map/HeatmapWidget';
import { fadeInUp, staggerContainer, staggerItem } from '../animations/variants';
import { TypeBadge, StatusBadge, CategoryBadge, BlockchainBadge } from '../components/ui/Badges';
import BlockchainProofModal from '../components/blockchain/BlockchainProofModal';
import { timeAgo, truncate, formatDate } from '../utils/helpers';
import { mockCategories } from '../data/mockItems';

export default function AdminDashboardPage() {
  const { stats, zones, heatmapPoints, matches, items, resolveClaim, overrideLock } = useApp();
  
  // Tab navigation: 'reports' (default view), 'analytics', 'disputes'
  const [activeTab, setActiveTab] = useState('reports'); 
  const [expandedMatchId, setExpandedMatchId] = useState(null);
  const [zoomImage, setZoomImage] = useState(null);

  // Blockchain proof modal state
  const [selectedProofItem, setSelectedProofItem] = useState(null);
  const [showProofModal, setShowProofModal] = useState(false);

  // Search & filter state for User Submitted Reports
  const [reportSearch, setReportSearch] = useState('');
  const [reportTypeFilter, setReportTypeFilter] = useState('All'); // 'All', 'Lost', 'Found', 'Matched', 'Claimed'
  const [reportCategoryFilter, setReportCategoryFilter] = useState('All');

  // Filter items: strictly reports submitted by campus users (excluding admin self-reports)
  const userReports = useMemo(() => {
    return (items || []).filter(item => {
      const role = item.reportedBy?.role?.toLowerCase();
      return role !== 'admin';
    });
  }, [items]);

  // Apply search & category/type filters
  const filteredUserReports = useMemo(() => {
    return userReports.filter(item => {
      const query = reportSearch.toLowerCase().trim();
      const matchesSearch = !query ||
        (item.title || '').toLowerCase().includes(query) ||
        (item.description || '').toLowerCase().includes(query) ||
        (item.reportedBy?.name || '').toLowerCase().includes(query) ||
        (item.reportedBy?.id || '').toLowerCase().includes(query) ||
        (item.location?.label || '').toLowerCase().includes(query) ||
        (item.ocrText || '').toLowerCase().includes(query) ||
        (item.tags || []).some(t => t.toLowerCase().includes(query));

      const matchesType = reportTypeFilter === 'All'
        || (item.type && item.type.toLowerCase() === reportTypeFilter.toLowerCase())
        || (item.status && item.status.toLowerCase() === reportTypeFilter.toLowerCase());

      const matchesCategory = reportCategoryFilter === 'All'
        || item.category === reportCategoryFilter;

      return matchesSearch && matchesType && matchesCategory;
    });
  }, [userReports, reportSearch, reportTypeFilter, reportCategoryFilter]);

  // Counts for filters
  const totalUserCount = userReports.length;
  const lostCount = userReports.filter(i => i.type === 'lost').length;
  const foundCount = userReports.filter(i => i.type === 'found').length;
  const matchedCount = userReports.filter(i => i.status === 'matched').length;
  const claimedCount = userReports.filter(i => i.status === 'claimed').length;
  const pendingClaimsCount = matches.filter(m => m.status === 'pending_claim').length;

  // Disputes & claims
  const disputes = matches.filter(m => 
    m.status === 'pending_claim' || 
    m.status === 'rejected' || 
    (m.claimAttempts && m.claimAttempts > 0)
  );

  const toggleExpand = (id) => {
    setExpandedMatchId(prev => prev === id ? null : id);
  };

  const handleOpenProof = (item, e) => {
    if (e) e.stopPropagation();
    setSelectedProofItem(item);
    setShowProofModal(true);
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto w-full">
      {/* Top Header & Role Indicator */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 glass-panel p-6 border-amber-500/20 bg-dark-panel/60">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-pulse" />
            <span className="text-xs font-bold text-amber-400 font-mono uppercase tracking-wider">
              Campus Security & Administration
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Admin <span className="text-amber-400">Dashboard</span>
          </h1>
          <p className="text-xs sm:text-sm text-white/50 mt-0.5">
            Audit user-submitted reports, monitor campus loss telemetry, and adjudicate ownership disputes.
          </p>
        </div>

        <div className="flex items-center gap-2 bg-black/40 border border-white/10 px-3 py-2 rounded-xl text-xs font-mono text-white/70 self-start sm:self-center">
          <span>🔒</span>
          <span>Role: <strong className="text-amber-400">Administrator</strong></span>
          <span className="text-white/30">|</span>
          <span className="text-emerald-400">Read-Only Audit</span>
        </div>
      </div>

      {/* Top Tab Bar */}
      <div className="flex flex-wrap items-center gap-2 border-b border-white/10 pb-2">
        <button
          onClick={() => setActiveTab('reports')}
          className={`px-4 py-2.5 text-xs sm:text-sm font-bold rounded-xl transition-all flex items-center gap-2 border ${
            activeTab === 'reports'
              ? 'border-amber-500/50 text-amber-400 bg-amber-500/10 shadow-[0_0_15px_rgba(245,158,11,0.25)]'
              : 'border-white/10 text-white/60 hover:text-white hover:bg-white/5'
          }`}
        >
          <span>📋</span>
          <span>User Submitted Reports</span>
          <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
            {totalUserCount}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('analytics')}
          className={`px-4 py-2.5 text-xs sm:text-sm font-bold rounded-xl transition-all flex items-center gap-2 border ${
            activeTab === 'analytics'
              ? 'border-neon-cyan/50 text-neon-cyan bg-neon-cyan/10 shadow-[0_0_15px_rgba(6,182,212,0.25)]'
              : 'border-white/10 text-white/60 hover:text-white hover:bg-white/5'
          }`}
        >
          <span>📊</span>
          <span>Analytics & Heatmap</span>
        </button>

        <button
          onClick={() => setActiveTab('disputes')}
          className={`px-4 py-2.5 text-xs sm:text-sm font-bold rounded-xl transition-all flex items-center gap-2 border ${
            activeTab === 'disputes'
              ? 'border-neon-purple/50 text-neon-purple bg-neon-purple/10 shadow-[0_0_15px_rgba(168,85,247,0.25)]'
              : 'border-white/10 text-white/60 hover:text-white hover:bg-white/5'
          }`}
        >
          <span>🛡️</span>
          <span>Claims & Disputes Portal</span>
          {pendingClaimsCount > 0 && (
            <span className="bg-neon-pink text-white text-[10px] px-2 py-0.5 rounded-full font-bold animate-pulse">
              {pendingClaimsCount} Pending
            </span>
          )}
        </button>
      </div>

      {/* ============================================================== */}
      {/* TAB 1: USER SUBMITTED REPORTS (READ-ONLY AUDIT VIEW)           */}
      {/* ============================================================== */}
      {activeTab === 'reports' && (
        <motion.div {...fadeInUp} className="space-y-6">
          {/* Read-Only Banner */}
          <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-inner">
            <div className="flex items-center gap-3">
              <span className="text-2xl">📑</span>
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  User Submitted Reports Registry
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30 uppercase">
                    Read-Only
                  </span>
                </h3>
                <p className="text-xs text-white/60">
                  Inspecting all lost and found item reports logged by verified students and campus members.
                </p>
              </div>
            </div>
            <div className="text-xs font-mono text-white/50 bg-black/40 px-3 py-1.5 rounded-lg border border-white/10 self-start sm:self-center">
              Active Records: <strong className="text-amber-400">{filteredUserReports.length}</strong> / {totalUserCount}
            </div>
          </div>

          {/* Search & Filter Controls */}
          <div className="glass-panel p-5 border border-white/10 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {/* Search Bar */}
              <div className="md:col-span-2 relative">
                <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <input
                  type="text"
                  placeholder="Search by title, description, student name, ID, or location..."
                  value={reportSearch}
                  onChange={e => setReportSearch(e.target.value)}
                  className="glass-input pl-10 pr-8 py-2 w-full text-xs sm:text-sm text-white placeholder-white/40 focus:border-amber-500/60"
                />
                {reportSearch && (
                  <button
                    onClick={() => setReportSearch('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white text-xs"
                  >
                    ✕
                  </button>
                )}
              </div>

              {/* Category Filter */}
              <div>
                <select
                  value={reportCategoryFilter}
                  onChange={e => setReportCategoryFilter(e.target.value)}
                  className="glass-input py-2 px-3 w-full text-xs sm:text-sm text-white bg-dark-panel border border-white/10 focus:border-amber-500/60"
                >
                  <option value="All" className="bg-[#0b0f17] text-white">All Categories ({totalUserCount})</option>
                  {mockCategories.filter(c => c !== 'All').map(cat => (
                    <option key={cat} value={cat} className="bg-[#0b0f17] text-white">
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Quick Filter Badges */}
            <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-white/5">
              {[
                { label: 'All Reports', value: 'All', count: totalUserCount },
                { label: '🔍 Lost Items', value: 'Lost', count: lostCount },
                { label: '📦 Found Items', value: 'Found', count: foundCount },
                { label: '✨ Matched', value: 'Matched', count: matchedCount },
                { label: '✅ Claimed', value: 'Claimed', count: claimedCount }
              ].map(f => (
                <button
                  key={f.value}
                  onClick={() => setReportTypeFilter(f.value)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all border ${
                    reportTypeFilter === f.value
                      ? 'bg-amber-500/20 border-amber-500/50 text-amber-300 shadow-[0_0_10px_rgba(245,158,11,0.2)]'
                      : 'bg-white/5 border-white/10 text-white/50 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  {f.label} <span className="opacity-60 ml-1">({f.count})</span>
                </button>
              ))}
            </div>
          </div>

          {/* Reports List */}
          {filteredUserReports.length === 0 ? (
            <div className="glass-panel p-12 text-center border border-white/10 space-y-3">
              <span className="text-4xl block">🔍</span>
              <h3 className="text-base font-bold text-white">No user-submitted reports found</h3>
              <p className="text-xs text-white/50 max-w-md mx-auto">
                No reports matched the current query or filter criteria. Try adjusting your search term.
              </p>
              <button
                onClick={() => { setReportSearch(''); setReportTypeFilter('All'); setReportCategoryFilter('All'); }}
                className="mt-2 px-4 py-2 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-bold hover:bg-amber-500/20 transition-all"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {filteredUserReports.map(item => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="glass-panel border-white/10 p-5 hover:border-amber-500/30 transition-all space-y-4 relative overflow-hidden"
                >
                  {/* Top Metadata Bar */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/10">
                    <div className="flex flex-wrap items-center gap-2">
                      <TypeBadge type={item.type} />
                      <StatusBadge status={item.status} />
                      <CategoryBadge category={item.category} />
                    </div>

                    <div className="flex items-center gap-3 text-xs text-white/40 font-mono">
                      <span>Report ID: <strong className="text-white/70">{item.id}</strong></span>
                      <span>•</span>
                      <span>{timeAgo(item.createdAt)}</span>
                    </div>
                  </div>

                  {/* Main Grid: Photo + Details */}
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-start">
                    {/* Left: Image Box */}
                    <div className="md:col-span-1">
                      {item.images && item.images.length > 0 ? (
                        <div
                          className="relative h-36 rounded-xl overflow-hidden border border-white/10 cursor-zoom-in group bg-slate-950/80"
                          onClick={() => setZoomImage(item.images[0])}
                          title="Click to view full image"
                        >
                          <img
                            src={item.images[0]}
                            alt={item.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            onError={(e) => {
                              e.target.onerror = null;
                              e.target.src = '/items/backpack.jpg';
                            }}
                          />
                          <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                            <span className="text-[10px] text-white font-bold bg-black/70 px-2 py-1 rounded">
                              🔍 Click to Zoom
                            </span>
                          </div>
                        </div>
                      ) : (
                        <div className="h-36 rounded-xl border border-white/10 bg-white/5 flex flex-col items-center justify-center text-white/30 text-xs">
                          <span className="text-2xl mb-1">📷</span>
                          <span>No Image Provided</span>
                        </div>
                      )}
                    </div>

                    {/* Right: Detailed Fields */}
                    <div className="md:col-span-3 space-y-3">
                      <div>
                        <h3 className="text-base font-bold text-white tracking-wide">
                          {item.title}
                        </h3>
                        <p className="text-xs text-white/70 mt-1 leading-relaxed">
                          {item.description}
                        </p>
                      </div>

                      {/* Reporter Information Box */}
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 p-3 rounded-lg bg-white/5 border border-white/10 text-xs">
                        <div>
                          <span className="text-[10px] font-bold text-white/40 uppercase block">Reported By (User)</span>
                          <span className="font-semibold text-white">{item.reportedBy?.name || 'Campus Student'}</span>
                        </div>
                        <div>
                          <span className="text-[10px] font-bold text-white/40 uppercase block">User / Student ID</span>
                          <span className="font-mono text-amber-300">{item.reportedBy?.id || 'N/A'}</span>
                        </div>
                        <div>
                          <span className="text-[10px] font-bold text-white/40 uppercase block">Reported Location</span>
                          <span className="text-white/80 truncate block" title={item.location?.label}>
                            📍 {item.location?.label || 'Campus premises'}
                          </span>
                        </div>
                      </div>

                      {/* Vision & OCR Telemetry */}
                      {(item.ocrText || item.aiCategory || (item.tags && item.tags.length > 0)) && (
                        <div className="flex flex-wrap items-center gap-2 pt-1">
                          {item.ocrText && (
                            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-500/10 text-amber-300 border border-amber-500/30 flex items-center gap-1">
                              <span>📝 Detected OCR:</span>
                              <span className="font-bold truncate max-w-xs">"{truncate(item.ocrText, 35)}"</span>
                            </span>
                          )}

                          {item.aiCategory && (
                            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-neon-cyan/10 text-neon-cyan border border-neon-cyan/30">
                              🤖 AI Classified: {item.aiCategory} ({item.aiConfidence || 75}%)
                            </span>
                          )}

                          {(item.tags || []).slice(0, 4).map(tag => (
                            <span key={tag} className="text-[10px] px-2 py-0.5 rounded bg-white/5 text-white/50 border border-white/10">
                              #{tag}
                            </span>
                          ))}
                        </div>
                      )}

                      {/* Blockchain Ledger Verification Row */}
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/5">
                        <div className="flex items-center gap-2">
                          <span className="text-xs">⛓️</span>
                          <span className="text-[11px] font-mono text-white/60">
                            Ledger Hash: <strong className="text-white/80">{item.blockchainHash ? truncate(item.blockchainHash, 22) : '0x99e7...Recorded'}</strong>
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={(e) => handleOpenProof(item, e)}
                          className="px-3 py-1.5 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-400 font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer"
                        >
                          <span>📜 View On-Chain Proof</span>
                          <span>➔</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>
      )}

      {/* ============================================================== */}
      {/* TAB 2: ANALYTICS & HEATMAP OVERVIEW                            */}
      {/* ============================================================== */}
      {activeTab === 'analytics' && (
        <div className="space-y-6">
          <motion.div
            {...fadeInUp}
            className="glass-panel border-amber-500/30 p-6 text-center bg-dark-panel/60"
          >
            <h2 className="text-2xl font-bold text-white mb-1 text-glow-amber">Campus Analytics & Telemetry</h2>
            <p className="text-xs sm:text-sm text-white/50">Item distribution metrics, recovery rate, and high-loss zones</p>
          </motion.div>

          {/* Metric Cards */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="glass-panel border-white/10 p-6 bg-dark-panel/40"
          >
            <p className="text-xs font-bold text-amber-400 uppercase tracking-wider text-center mb-5 font-mono">
              Aggregate Lost & Found Incident Metrics
            </p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <StatCard label="Total Lost" value={stats.totalLost} color="pink" />
              <StatCard label="Total Found" value={stats.totalFound} color="green" />
              <StatCard label="Total Matched" value={stats.totalMatched} color="purple" />
              <StatCard label="Total Claimed" value={stats.totalClaimed} color="cyan" />
            </div>
          </motion.div>

          {/* Heatmap Widget */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="glass-panel border-white/10 p-6 bg-dark-panel/40"
          >
            <p className="text-xs font-bold text-neon-cyan uppercase tracking-wider text-center mb-5 font-mono">
              Heatmap of Reported Incident Locations
            </p>
            <div className="rounded-xl overflow-hidden glass-card border border-white/10">
              <HeatmapWidget points={heatmapPoints} zones={zones} />
            </div>
          </motion.div>

          {/* High Loss Zones */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="glass-panel border-white/10 p-6 bg-dark-panel/40"
          >
            <p className="text-xs font-bold text-neon-pink uppercase tracking-wider text-center mb-5 font-mono">
              High-Loss Clusters & Vulnerability Assessment
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {zones.map((zone, idx) => (
                <motion.div
                  key={zone.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.3 + idx * 0.1 }}
                  className="glass-card border-white/10 bg-white/5 p-4 flex items-center justify-between"
                >
                  <div>
                    <p className="text-sm font-semibold text-white/90">{zone.name}</p>
                    <p className="text-xs text-white/40 mt-1">{zone.count} incidents reported</p>
                  </div>
                  <div className={`px-2.5 py-1 rounded-md text-xs font-bold border
                    ${zone.trend.startsWith('+') ? 'bg-red-500/10 text-red-400 border-red-500/30' : 'bg-neon-green/10 text-neon-green border-neon-green/30'}`}
                  >
                    {zone.trend}
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      )}

      {/* ============================================================== */}
      {/* TAB 3: CLAIMS & DISPUTES PORTAL                                */}
      {/* ============================================================== */}
      {activeTab === 'disputes' && (
        <div className="glass-panel border-neon-purple/30 p-6 space-y-6 bg-dark-panel/60">
          <motion.div {...fadeInUp} className="text-center pb-2 border-b border-white/10">
            <h2 className="text-2xl font-bold text-white text-glow-purple">Claims & Handover Portal</h2>
            <p className="text-xs text-white/40 mt-1">Review student ownership proofs, OCR match validity, and manage security lockouts</p>
          </motion.div>

          {disputes.length === 0 ? (
            <div className="text-center py-20 text-white/30 italic">
              <p className="text-4xl mb-2">📁</p>
              <p>No active disputes or claims pending review.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {disputes.map(match => {
                const lostItem = items.find(i => i.id === match.lostItemId);
                const foundItem = items.find(i => i.id === match.foundItemId);
                const isExpanded = expandedMatchId === match.id;
                const isLocked = (match.claimAttempts || 0) >= 3;

                return (
                  <motion.div
                    key={match.id}
                    layout
                    className={`glass-panel border-l-4 transition-all duration-300 ${
                      isLocked 
                        ? 'border-red-500 bg-red-500/5' 
                        : match.status === 'pending_claim' 
                          ? 'border-neon-purple bg-neon-purple/5' 
                          : 'border-neon-green bg-neon-green/5'
                    }`}
                  >
                    <div
                      onClick={() => toggleExpand(match.id)}
                      className="p-4 flex items-center justify-between cursor-pointer select-none"
                    >
                      <div className="space-y-1">
                        <h3 className="text-sm font-bold text-white flex items-center gap-2">
                          {lostItem?.title || 'Unknown Item'}
                          <span className="text-[10px] text-white/30 font-mono">({match.id})</span>
                        </h3>
                        <div className="flex gap-4 text-[10px] text-white/50">
                          <span>Similarity: <strong className="text-neon-green">{match.similarityScore}%</strong></span>
                          <span>Distance: <strong>{match.locationDistance} km</strong></span>
                          <span>Attempts: <strong className={isLocked ? 'text-red-400 font-bold' : 'text-white'}>{match.claimAttempts || 0}/3</strong></span>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        {isLocked ? (
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-red-500/20 border border-red-500/40 text-red-400 uppercase">
                            Locked Out
                          </span>
                        ) : match.status === 'pending_claim' ? (
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-neon-purple/20 border border-neon-purple/40 text-neon-purple uppercase">
                            Pending Review
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-neon-green/20 border border-neon-green/40 text-neon-green uppercase">
                            {match.status}
                          </span>
                        )}
                        <span className="text-white/40 transform transition-transform duration-300" style={{ transform: isExpanded ? 'rotate(90deg)' : 'none' }}>
                          ▶
                        </span>
                      </div>
                    </div>

                    <AnimatePresence>
                      {isExpanded && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className="px-4 pb-4 border-t border-white/5 pt-4 space-y-5 overflow-hidden"
                        >
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="glass-card bg-white/3 p-3 space-y-2 border border-neon-cyan/20">
                              <p className="text-[10px] font-bold text-neon-cyan uppercase tracking-wider">Reported Lost By Owner</p>
                              <p className="text-xs font-semibold text-white">{lostItem?.reportedBy?.name} <span className="text-white/30 font-mono">({lostItem?.reportedBy?.id})</span></p>
                              <p className="text-xs text-white/70">{lostItem?.description}</p>
                              <p className="text-[10px] text-white/30">📍 {lostItem?.location?.label || 'Unknown location'}</p>
                            </div>

                            <div className="glass-card bg-white/3 p-3 space-y-2 border border-neon-green/20">
                              <p className="text-[10px] font-bold text-neon-green uppercase tracking-wider">Reported Found By Finder</p>
                              <p className="text-xs font-semibold text-white">{foundItem?.reportedBy?.name} <span className="text-white/30 font-mono">({foundItem?.reportedBy?.id})</span></p>
                              <p className="text-xs text-white/70">{foundItem?.description}</p>
                              <p className="text-[10px] text-white/30">📍 {foundItem?.location?.label || 'Unknown location'}</p>
                            </div>
                          </div>

                          <div className="glass-card bg-white/3 p-4 border border-white/5 space-y-4">
                            <p className="text-xs font-bold text-white uppercase tracking-wider pb-1 border-b border-white/5">Verification Proof Documents</p>
                            
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                              <div className="space-y-1">
                                <span className="text-[10px] font-bold text-white/40 uppercase block">Student ID Number</span>
                                <div className="flex items-center gap-2">
                                  <span className="text-sm font-semibold text-white font-mono">{match.verification?.studentId || 'Not Provided'}</span>
                                  {match.ocrVerified !== undefined && (
                                    match.ocrVerified ? (
                                      <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-green-500/10 text-green-400 border border-green-500/20">OCR MATCHED</span>
                                    ) : (
                                      <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-red-500/10 text-red-400 border border-red-500/20" title="Student ID not found in image text">OCR MISMATCH</span>
                                    )
                                  )}
                                </div>
                              </div>
                              
                              <div className="md:col-span-2 space-y-1">
                                <span className="text-[10px] font-bold text-white/40 uppercase block">Student ID Card Scan</span>
                                {match.verification?.proofImage ? (
                                  <div 
                                    className="relative w-36 h-20 rounded border border-white/10 overflow-hidden cursor-zoom-in group bg-white/5"
                                    onClick={() => setZoomImage(match.verification.proofImage)}
                                  >
                                    <img src={match.verification.proofImage} alt="ID Scan Proof" className="w-full h-full object-cover transition-transform group-hover:scale-105" />
                                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                      <span className="text-[10px] text-white font-bold bg-black/60 px-2 py-0.5 rounded">Click to Zoom</span>
                                    </div>
                                  </div>
                                ) : (
                                  <span className="text-xs text-white/30 italic block pt-1">No ID Image Uploaded</span>
                                )}
                              </div>
                            </div>

                            <div className="space-y-3 pt-2">
                              <div className="space-y-1">
                                <span className="text-[10px] font-bold text-white/40 uppercase block">Challenge 1: Unique Item Marks / Scratches</span>
                                <p className="text-xs text-white/80 bg-black/20 p-2 rounded border border-white/5">{match.verification?.uniqueMarks || 'No response provided.'}</p>
                              </div>
                              <div className="space-y-1">
                                <span className="text-[10px] font-bold text-white/40 uppercase block">Challenge 2: Description of Hidden Contents</span>
                                <p className="text-xs text-white/80 bg-black/20 p-2 rounded border border-white/5">{match.verification?.contentsDesc || 'No response provided.'}</p>
                              </div>
                            </div>
                          </div>

                          <div className="flex justify-between items-center border-t border-white/5 pt-4">
                            <div className="text-[10px] text-white/30">
                              Match registered: {new Date(match.matchedAt || Date.now()).toLocaleDateString()}
                            </div>

                            <div className="flex gap-2">
                              {isLocked ? (
                                <button
                                  onClick={() => overrideLock(match.id)}
                                  className="px-4 py-2 text-xs font-bold rounded border border-neon-cyan/50 bg-neon-cyan/10 text-neon-cyan hover:bg-neon-cyan/20 transition-all flex items-center gap-1.5"
                                >
                                  🔑 Override Lock / Reset Attempts
                                </button>
                              ) : match.status === 'pending_claim' ? (
                                <>
                                  <button
                                    onClick={() => resolveClaim(match.id, false)}
                                    className="px-4 py-2 text-xs font-bold rounded border border-red-500/50 bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-all"
                                  >
                                    Decline / Reject Proof
                                  </button>
                                  <button
                                    onClick={() => resolveClaim(match.id, true)}
                                    className="px-4 py-2 text-xs font-bold rounded border border-neon-green/50 bg-neon-green/10 text-neon-green hover:bg-neon-green/20 transition-all"
                                  >
                                    Approve Handover
                                  </button>
                                </>
                              ) : (
                                <button
                                  onClick={() => overrideLock(match.id)}
                                  className="px-4 py-2 text-xs font-bold rounded border border-white/10 bg-white/5 text-white/60 hover:bg-white/10 hover:text-white transition-all"
                                >
                                  Reopen / Edit Claim
                                </button>
                              )}
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Photo Zoom Modal */}
      <AnimatePresence>
        {zoomImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] flex items-center justify-center bg-black/90 backdrop-blur-md p-4 cursor-zoom-out"
            onClick={() => setZoomImage(null)}
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              className="max-w-2xl max-h-[85vh] overflow-hidden rounded-lg border border-white/15 shadow-[0_0_50px_rgba(0,0,0,0.8)] bg-dark-panel p-2 relative"
              onClick={e => e.stopPropagation()}
            >
              <img src={zoomImage} alt="Verification Zoom Proof" className="max-w-full max-h-[75vh] object-contain rounded-md" />
              <button
                onClick={() => setZoomImage(null)}
                className="absolute top-4 right-4 w-8 h-8 rounded-full bg-black/60 border border-white/10 text-white flex items-center justify-center hover:bg-white/10 transition-all"
              >
                ✕
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Blockchain Proof Modal for Auditing */}
      <BlockchainProofModal
        item={selectedProofItem}
        isOpen={showProofModal}
        onClose={() => { setShowProofModal(false); setSelectedProofItem(null); }}
      />
    </div>
  );
}
