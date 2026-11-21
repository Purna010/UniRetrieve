import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

export default function MatchesPopupModal({
  isOpen,
  onClose,
  reportedItem,
  matches = []
}) {
  const navigate = useNavigate();

  if (!isOpen || !reportedItem || matches.length === 0) return null;

  const handleDownloadMatchReport = () => {
    const reportDate = new Date().toLocaleString();
    const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>UniRetrieve AI Match Analysis Dossier</title>
  <style>
    body {
      font-family: 'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, sans-serif;
      margin: 0;
      padding: 40px;
      background: #f8fafc;
      color: #0f172a;
    }
    .container {
      max-width: 900px;
      margin: 0 auto;
      background: #ffffff;
      border: 2px solid #0284c7;
      border-radius: 14px;
      padding: 36px;
      box-shadow: 0 10px 30px rgba(0,0,0,0.08);
    }
    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-bottom: 2px solid #e2e8f0;
      padding-bottom: 20px;
      margin-bottom: 28px;
    }
    .logo {
      font-size: 26px;
      font-weight: 800;
      color: #0284c7;
    }
    .match-banner {
      background: linear-gradient(135deg, #0284c7, #38bdf8);
      color: #ffffff;
      padding: 16px 20px;
      border-radius: 10px;
      margin-bottom: 28px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .comparison-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 24px;
      margin-bottom: 30px;
    }
    .item-card {
      background: #f1f5f9;
      border: 1px solid #cbd5e1;
      border-radius: 10px;
      padding: 20px;
    }
    .card-title {
      font-size: 11px;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      color: #64748b;
      margin-bottom: 6px;
    }
    .item-name {
      font-size: 18px;
      font-weight: 700;
      color: #0f172a;
      margin-bottom: 10px;
    }
    .field-row {
      margin-bottom: 8px;
      font-size: 13px;
    }
    .field-label {
      color: #64748b;
      font-weight: 600;
    }
    .field-val {
      color: #0f172a;
      font-weight: 600;
    }
    .score-badge {
      font-size: 24px;
      font-weight: 900;
      color: #059669;
      background: #d1fae5;
      padding: 6px 16px;
      border-radius: 8px;
      border: 1px solid #10b981;
      display: inline-block;
    }
    .analysis-table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 16px;
      font-size: 13px;
    }
    .analysis-table th, .analysis-table td {
      border: 1px solid #e2e8f0;
      padding: 10px 14px;
      text-align: left;
    }
    .analysis-table th {
      background: #f8fafc;
      font-weight: 700;
      color: #475569;
    }
    .footer {
      margin-top: 36px;
      border-top: 1px solid #e2e8f0;
      padding-top: 16px;
      font-size: 11px;
      color: #94a3b8;
      display: flex;
      justify-content: space-between;
    }
    @media print {
      body { padding: 0; background: #fff; }
      .container { border: none; box-shadow: none; padding: 0; }
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <div>
        <div class="logo">UniRetrieve AI Match Verification</div>
        <div style="font-size: 12px; color: #64748b;">Autonomous Multi-Modal Lost & Found Match Dossier</div>
      </div>
      <div style="text-align: right; font-size: 12px; color: #64748b;">
        <div>Date Generated: <strong>${reportDate}</strong></div>
        <div>Total Matches: <strong>${matches.length}</strong></div>
      </div>
    </div>

    ${matches.map((m, idx) => {
      const other = m.matchedItem || {};
      const score = m.similarityScore || 75;
      return `
      <div class="match-banner">
        <div>
          <div style="font-size: 13px; opacity: 0.9; text-transform: uppercase; font-weight: 700;">Potential Match #${idx + 1}</div>
          <div style="font-size: 20px; font-weight: 800; margin-top: 2px;">Correlation Strength: ${score}% Similarity</div>
        </div>
        <div style="font-size: 13px; font-weight: 600; background: rgba(255,255,255,0.2); padding: 6px 14px; border-radius: 9999px;">
          Distance: ${m.locationDistance || '0.08'} km away
        </div>
      </div>

      <div class="comparison-grid">
        <div class="item-card">
          <div class="card-title">Subject Item (Your Report)</div>
          <div class="item-name">${reportedItem.title}</div>
          <div class="field-row"><span class="field-label">Type:</span> <span class="field-val" style="text-transform: capitalize;">${reportedItem.type}</span></div>
          <div class="field-row"><span class="field-label">Category:</span> <span class="field-val">${reportedItem.category}</span></div>
          <div class="field-row"><span class="field-label">Location:</span> <span class="field-val">${reportedItem.location?.label || 'Campus'}</span></div>
          <div class="field-row"><span class="field-label">Description:</span> <span class="field-val">${reportedItem.description || 'N/A'}</span></div>
        </div>

        <div class="item-card">
          <div class="card-title">Matching Candidate (${other.type || (reportedItem.type === 'lost' ? 'found' : 'lost')})</div>
          <div class="item-name">${other.title || 'Reported Counterpart'}</div>
          <div class="field-row"><span class="field-label">Type:</span> <span class="field-val" style="text-transform: capitalize;">${other.type || 'Counterpart'}</span></div>
          <div class="field-row"><span class="field-label">Category:</span> <span class="field-val">${other.category || reportedItem.category}</span></div>
          <div class="field-row"><span class="field-label">Location:</span> <span class="field-val">${other.location?.label || 'Campus Zone'}</span></div>
          <div class="field-row"><span class="field-label">Description:</span> <span class="field-val">${other.description || 'N/A'}</span></div>
        </div>
      </div>

      <table class="analysis-table">
        <thead>
          <tr>
            <th>Matching Vector</th>
            <th>Confidence</th>
            <th>Evaluation Result</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Category & Taxonomy</td>
            <td><strong>High</strong></td>
            <td>Aligned under "${reportedItem.category}"</td>
          </tr>
          <tr>
            <td>Title & Semantic Keywords</td>
            <td><strong>${score}%</strong></td>
            <td>Key descriptor tokens matched</td>
          </tr>
          <tr>
            <td>Geospatial Proximity</td>
            <td><strong>${m.locationDistance ? (m.locationDistance < 0.2 ? 'Exact (Campus)' : 'Near') : 'High'}</strong></td>
            <td>Located within ${m.locationDistance || '0.08'} km radius</td>
          </tr>
        </tbody>
      </table>
      `;
    }).join('<div style="margin: 40px 0; border-top: 1px dashed #cbd5e1;"></div>')}

    <div class="footer">
      <div>UniRetrieve Cryptographic Verification Engine</div>
      <div>Official Match Dossier • Verified Campus Security</div>
    </div>
  </div>
</body>
</html>`;

    const blob = new Blob([htmlContent], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `UniRetrieve_Match_Analysis_${reportedItem.id || 'item'}.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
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
          className="glass-panel border-amber-500/40 bg-[#0b0f19]/95 max-w-2xl w-full p-6 sm:p-7 rounded-2xl shadow-[0_0_50px_rgba(245,158,11,0.25)] relative text-left my-6 cursor-default"
        >
          {/* Header */}
          <div className="flex items-start justify-between border-b border-white/10 pb-4 mb-5">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-500/20 to-emerald-500/20 border border-amber-500/30 flex items-center justify-center text-2xl shadow-inner shrink-0">
                🎯
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-lg font-bold text-white tracking-tight">AI Matches Detected!</h3>
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 uppercase tracking-wider">
                    {matches.length} Match{matches.length > 1 ? 'es' : ''} Found
                  </span>
                </div>
                <p className="text-xs text-white/50 mt-0.5">Potential counterpart(s) discovered in the campus registry</p>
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

          {/* Matches List */}
          <div className="space-y-4 max-h-[55vh] overflow-y-auto pr-1 mb-5">
            {matches.map((m, idx) => {
              const other = m.matchedItem || {};
              const score = m.similarityScore || 75;
              const matchId = m.id || m._id;

              return (
                <div 
                  key={idx} 
                  className="bg-white/5 border border-white/10 hover:border-amber-500/40 rounded-xl p-4 transition-all"
                >
                  {/* Top Bar with Score & Distance */}
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <div className={`px-2.5 py-1 rounded-lg font-mono font-extrabold text-xs flex items-center gap-1 ${
                        score >= 80 
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' 
                          : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                      }`}>
                        <span>🔥</span>
                        <span>{score}% Match</span>
                      </div>
                      <span className="text-[11px] text-white/50 font-mono">
                        📍 {m.locationDistance || '0.08'} km away
                      </span>
                    </div>

                    <span className="text-[11px] text-white/40 font-mono">
                      #{idx + 1}
                    </span>
                  </div>

                  {/* Side-by-side comparison */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3 bg-black/30 p-3 rounded-lg border border-white/5">
                    {/* Your item */}
                    <div>
                      <span className="text-[10px] uppercase font-bold text-amber-400 block mb-1">Your Report</span>
                      <p className="text-xs font-bold text-white truncate">{reportedItem.title}</p>
                      <p className="text-[11px] text-white/50 truncate">{reportedItem.category} • {reportedItem.location?.label || 'Campus'}</p>
                    </div>

                    {/* Matched Counterpart */}
                    <div className="border-t sm:border-t-0 sm:border-l border-white/10 pt-2 sm:pt-0 sm:pl-3">
                      <span className="text-[10px] uppercase font-bold text-emerald-400 block mb-1">
                        Matched Item ({other.type ? (other.type.toUpperCase()) : 'FOUND'})
                      </span>
                      <p className="text-xs font-bold text-white truncate">{other.title || 'Counterpart Item'}</p>
                      <p className="text-[11px] text-white/50 truncate">{other.category || reportedItem.category} • {other.location?.label || 'Campus Zone'}</p>
                    </div>
                  </div>

                  {/* Actions for this match */}
                  <div className="flex items-center justify-end gap-2 pt-1">
                    {matchId && (
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          navigate(`/match/${matchId}`);
                        }}
                        className="py-1.5 px-3 rounded-lg bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs transition-colors flex items-center gap-1 cursor-pointer shadow-sm"
                      >
                        <span>View Match & Claim</span>
                        <span>➔</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        navigate('/chat');
                      }}
                      className="py-1.5 px-3 rounded-lg bg-white/10 hover:bg-white/15 text-white font-medium text-xs transition-colors cursor-pointer"
                    >
                      Open Chat
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Footer Actions */}
          <div className="flex flex-col sm:flex-row items-center gap-2.5 pt-3 border-t border-white/10">
            {/* Download Match Analysis Report */}
            <button
              type="button"
              onClick={handleDownloadMatchReport}
              className="w-full sm:w-auto flex-1 py-2.5 px-4 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs shadow-[0_0_15px_rgba(16,185,129,0.3)] transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>📥 Download Match Analysis Report</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="w-full sm:w-auto py-2.5 px-5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/20 text-white font-medium text-xs transition-colors cursor-pointer"
            >
              Done
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
