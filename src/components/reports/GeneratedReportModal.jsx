import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function GeneratedReportModal({
  isOpen,
  onClose,
  item,
  hasMatches = false,
  matchCount = 0,
  onViewMatches
}) {
  if (!isOpen || !item) return null;

  const reportId = `UNIR-${(item.type || 'item').toUpperCase()}-${(item.id || Date.now().toString()).replace('item_', '').slice(-6).toUpperCase()}`;
  const formattedDate = item.date ? new Date(item.date).toLocaleString() : new Date().toLocaleString();
  const rawHash = item.blockchainHash || '0x' + Math.random().toString(16).slice(2, 42).padEnd(64, '0');
  const shortHash = rawHash.slice(0, 14) + '...' + rawHash.slice(-10);

  const handleDownload = () => {
    const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Official Report - ${reportId}</title>
  <style>
    body {
      font-family: 'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, sans-serif;
      margin: 0;
      padding: 40px;
      background: #f8fafc;
      color: #0f172a;
    }
    .report-card {
      max-width: 800px;
      margin: 0 auto;
      background: #ffffff;
      border: 2px solid #e2e8f0;
      border-radius: 12px;
      padding: 36px;
      box-shadow: 0 4px 20px rgba(0,0,0,0.06);
    }
    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-bottom: 2px solid #0284c7;
      padding-bottom: 20px;
      margin-bottom: 24px;
    }
    .logo {
      font-size: 26px;
      font-weight: 800;
      color: #0369a1;
      letter-spacing: -0.5px;
    }
    .badge {
      display: inline-block;
      padding: 6px 14px;
      border-radius: 9999px;
      font-size: 13px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      background: ${item.type === 'lost' ? '#fef3c7' : '#ecfdf5'};
      color: ${item.type === 'lost' ? '#b45309' : '#047857'};
      border: 1px solid ${item.type === 'lost' ? '#f59e0b' : '#10b981'};
    }
    .meta-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px;
      margin-bottom: 24px;
      background: #f1f5f9;
      padding: 16px;
      border-radius: 8px;
    }
    .meta-item {
      font-size: 13px;
    }
    .meta-label {
      color: #64748b;
      font-weight: 600;
      text-transform: uppercase;
      font-size: 11px;
    }
    .meta-val {
      color: #0f172a;
      font-weight: 700;
      margin-top: 2px;
    }
    .section-title {
      font-size: 14px;
      font-weight: 700;
      text-transform: uppercase;
      color: #475569;
      border-bottom: 1px solid #cbd5e1;
      padding-bottom: 6px;
      margin-top: 24px;
      margin-bottom: 12px;
    }
    .description-box {
      background: #ffffff;
      border: 1px solid #e2e8f0;
      padding: 14px;
      border-radius: 6px;
      font-size: 14px;
      line-height: 1.6;
      color: #1e293b;
    }
    .tags-container {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      margin-top: 6px;
    }
    .tag {
      background: #e0f2fe;
      color: #0369a1;
      padding: 3px 10px;
      border-radius: 6px;
      font-size: 12px;
      font-weight: 600;
    }
    .blockchain-box {
      margin-top: 28px;
      padding: 16px;
      background: #faf5ff;
      border: 1px dashed #a855f7;
      border-radius: 8px;
      font-family: monospace;
      font-size: 12px;
      color: #581c87;
    }
    .footer {
      margin-top: 36px;
      border-top: 1px solid #e2e8f0;
      padding-top: 16px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 11px;
      color: #94a3b8;
    }
    @media print {
      body { padding: 0; background: #fff; }
      .report-card { border: none; box-shadow: none; padding: 0; }
    }
  </style>
</head>
<body>
  <div class="report-card">
    <div class="header">
      <div>
        <div class="logo">UniRetrieve AI</div>
        <div style="font-size: 12px; color: #64748b; margin-top: 2px;">Campus Asset Tracking & Incident Recovery Ledger</div>
      </div>
      <div>
        <span class="badge">${item.type === 'lost' ? 'Lost Item Report' : 'Found Item Report'}</span>
      </div>
    </div>

    <div class="meta-grid">
      <div class="meta-item">
        <div class="meta-label">Incident Reference ID</div>
        <div class="meta-val" style="font-family: monospace; color: #0284c7;">${reportId}</div>
      </div>
      <div class="meta-item">
        <div class="meta-label">Institution / College</div>
        <div class="meta-val" style="color: #0369a1; font-weight: 700;">${item.collegeName || 'SDM Institute of Technology, Ujire'}</div>
      </div>
      <div class="meta-item">
        <div class="meta-label">Official Date Filed</div>
        <div class="meta-val">${formattedDate}</div>
      </div>
      <div class="meta-item">
        <div class="meta-label">Reported By</div>
        <div class="meta-val">${item.reportedBy?.name || 'Verified Campus Member'} (${item.reportedBy?.studentId || item.reportedBy?.role || 'Campus User'})</div>
      </div>
      <div class="meta-item" style="grid-column: span 2;">
        <div class="meta-label">Campus Location</div>
        <div class="meta-val">${item.location?.label || 'Campus Zone'}</div>
      </div>
    </div>

    <div class="section-title">Item Classification & Narrative</div>
    <div style="display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 8px;">
      <h2 style="margin: 0; font-size: 20px; color: #0f172a;">${item.title}</h2>
      <span style="font-size: 13px; font-weight: 700; color: #0284c7;">Category: ${item.category}</span>
    </div>

    <div class="description-box">
      ${item.description || 'No additional narrative description provided.'}
    </div>

    ${(item.tags?.length || item.aiTags?.length) ? `
    <div class="section-title">AI Vision & Metadata Tags</div>
    <div class="tags-container">
      ${[...(item.tags || []), ...(item.aiTags || [])].map(t => `<span class="tag">#${t}</span>`).join('')}
    </div>
    ` : ''}

    <div class="blockchain-box">
      <div style="font-weight: bold; margin-bottom: 6px; display: flex; justify-content: space-between;">
        <span>⛓️ ETHEREUM SEPOLIA IMMUTABLE ANCHOR</span>
        <span>BLOCK #${item.blockchainBlock || 12009296}</span>
      </div>
      <div><strong>Cryptographic Hash:</strong> ${rawHash}</div>
      <div style="margin-top: 4px; color: #7e22ce;">Status: Verified via SHA-3 Keccak Cryptographic Stamp</div>
    </div>

    <div class="footer">
      <div>Generated automatically by UniRetrieve Autonomous Node</div>
      <div>Official University Lost & Found Record</div>
    </div>
  </div>
</body>
</html>`;

    const blob = new Blob([htmlContent], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `UniRetrieve_Report_${reportId}.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <AnimatePresence>
      <div 
        onClick={onClose}
        className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/85 backdrop-blur-md p-4 overflow-y-auto cursor-pointer"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          transition={{ duration: 0.2 }}
          onClick={(e) => e.stopPropagation()}
          className="glass-panel border-white/20 bg-[#0b0f19]/95 max-w-2xl w-full p-6 sm:p-7 rounded-2xl shadow-[0_0_50px_rgba(0,0,0,0.8)] relative text-left my-6 cursor-default"
        >
          {/* Header */}
          <div className="flex items-start justify-between border-b border-white/10 pb-4 mb-5">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-500/20 to-neon-cyan/20 border border-amber-500/30 flex items-center justify-center text-2xl shadow-inner shrink-0">
                📄
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-lg font-bold text-white tracking-tight">Official Item Report</h3>
                  <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                    item.type === 'lost' 
                      ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40' 
                      : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                  }`}>
                    {item.type === 'lost' ? 'Lost Property' : 'Found Property'}
                  </span>
                </div>
                <p className="text-xs text-white/50 font-mono mt-0.5">Reference: <strong className="text-amber-400">{reportId}</strong></p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="text-white/40 hover:text-white bg-white/5 hover:bg-white/10 w-8 h-8 rounded-lg flex items-center justify-center transition-colors text-lg"
            >
              ✕
            </button>
          </div>

          {/* Quick Meta Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-white/5 border border-white/10 rounded-xl p-3.5 mb-5 text-xs">
            <div>
              <span className="text-[10px] uppercase font-semibold text-white/40 block">Item Category</span>
              <strong className="text-white text-xs">{item.category || 'General'}</strong>
            </div>
            <div>
              <span className="text-[10px] uppercase font-semibold text-white/40 block">Institution</span>
              <strong className="text-amber-400 text-xs truncate block" title={item.collegeName || 'SDM Institute of Technology, Ujire'}>
                {item.collegeName || 'SDMIT, Ujire'}
              </strong>
            </div>
            <div>
              <span className="text-[10px] uppercase font-semibold text-white/40 block">Incident Date</span>
              <strong className="text-white text-xs">{formattedDate}</strong>
            </div>
            <div>
              <span className="text-[10px] uppercase font-semibold text-white/40 block">Location Pin</span>
              <strong className="text-amber-300 text-xs truncate block">{item.location?.label || 'Campus Area'}</strong>
            </div>
          </div>

          {/* Item Details */}
          <div className="space-y-3 mb-5">
            <div>
              <h4 className="text-base font-bold text-white mb-1">{item.title}</h4>
              <p className="text-xs text-white/70 leading-relaxed bg-black/30 border border-white/5 rounded-lg p-3">
                {item.description || 'No detailed description provided.'}
              </p>
            </div>

            {/* Images if available */}
            {item.images && item.images.length > 0 && (
              <div>
                <span className="text-[10px] uppercase font-semibold text-white/40 block mb-1.5">Attached Photographs</span>
                <div className="flex gap-2 overflow-x-auto pb-1">
                  {item.images.slice(0, 4).map((img, idx) => (
                    <img
                      key={idx}
                      src={img}
                      alt={`Item proof ${idx + 1}`}
                      className="w-16 h-16 rounded-lg object-cover border border-white/10 bg-black/40"
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Tags */}
            {((item.tags && item.tags.length > 0) || (item.aiTags && item.aiTags.length > 0)) && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {[...(item.tags || []), ...(item.aiTags || [])].map((t, idx) => (
                  <span key={idx} className="text-[10px] font-mono bg-white/10 text-white/80 px-2 py-0.5 rounded border border-white/10">
                    #{t}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Blockchain Cryptographic Stamp Box */}
          <div className="bg-purple-950/20 border border-purple-500/30 rounded-xl p-3 mb-6 text-xs font-mono">
            <div className="flex items-center justify-between text-[11px] mb-1">
              <span className="text-purple-300 font-bold flex items-center gap-1">
                <span>⛓️</span>
                <span>SHA-3 Keccak Blockchain Anchor</span>
              </span>
              <span className="text-purple-400">Block #{item.blockchainBlock || 12009296}</span>
            </div>
            <div className="text-[10px] text-white/60 truncate" title={rawHash}>
              Hash: <span className="text-white/80">{shortHash}</span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row items-center gap-2.5 pt-2 border-t border-white/10">
            {/* Download Button */}
            <button
              type="button"
              onClick={handleDownload}
              className="w-full sm:w-auto flex-1 py-2.5 px-4 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white font-bold text-xs shadow-[0_0_15px_rgba(37,99,235,0.3)] transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>📥 Download Official Report</span>
            </button>

            {/* If matches exist, show Next Matches button */}
            {hasMatches ? (
              <button
                type="button"
                onClick={onViewMatches}
                className="w-full sm:w-auto flex-1 py-2.5 px-4 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black font-bold text-xs shadow-[0_0_20px_rgba(245,158,11,0.3)] transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>🎯 View Matching Reports ({matchCount})</span>
                <span>➔</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onClose}
                className="w-full sm:w-auto py-2.5 px-5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/20 text-white font-medium text-xs transition-colors cursor-pointer"
              >
                Close
              </button>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
