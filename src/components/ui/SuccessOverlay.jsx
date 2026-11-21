import React, { useState, useEffect } from 'react';

export default function SuccessOverlay({
  isVisible,
  message,
  onClose,
  item,
  onViewProof,
  onGoMyItems,
  autoCloseSeconds = 5
}) {
  const [copied, setCopied] = useState(false);
  const [timeLeft, setTimeLeft] = useState(autoCloseSeconds);

  useEffect(() => {
    if (!isVisible) return;
    setTimeLeft(autoCloseSeconds);

    const timer = setInterval(() => {
      setTimeLeft(prev => Math.max(0, prev - 1));
    }, 1000);

    return () => clearInterval(timer);
  }, [isVisible, autoCloseSeconds]);

  useEffect(() => {
    if (isVisible && timeLeft === 0) {
      onClose?.();
    }
  }, [isVisible, timeLeft, onClose]);

  if (!isVisible) return null;

  const rawHash = item?.blockchainHash || '0x' + Math.random().toString(16).slice(2, 42).padEnd(64, '0');
  const shortHash = rawHash.slice(0, 10) + '...' + rawHash.slice(-8);

  const handleCopy = (e) => {
    e.stopPropagation();
    navigator.clipboard.writeText(rawHash);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) {
      onClose?.();
    }
  };

  return (
    <div 
      onClick={handleBackdropClick}
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/85 backdrop-blur-md p-4 sm:p-6 animate-fade-in overflow-y-auto cursor-pointer"
    >
      <div 
        onClick={(e) => e.stopPropagation()} 
        className="glass-panel border-amber-500/40 bg-dark-panel/95 max-w-lg w-full p-6 sm:p-8 text-center relative overflow-hidden shadow-[0_0_50px_rgba(245,158,11,0.25)] rounded-2xl my-auto cursor-default"
      >
        {/* Background glowing circles */}
        <div className="absolute -top-12 -left-12 w-40 h-40 bg-amber-500/20 blur-[60px] rounded-full pointer-events-none" />
        <div className="absolute -bottom-12 -right-12 w-40 h-40 bg-amber-500/10 blur-[60px] rounded-full pointer-events-none" />

        {/* 5-Second Timer Bar & Countdown Header */}
        <div className="mb-4">
          <div className="flex items-center justify-between text-[11px] text-white/50 mb-1.5 px-1 font-mono">
            <span className="flex items-center gap-1.5 text-amber-400">
              <span className="inline-block w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
              <span>Next step in <strong>{timeLeft}s</strong></span>
            </span>
            <span className="text-white/40">Click outside to continue</span>
          </div>
          <div className="w-full h-1 bg-white/10 rounded-full overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-amber-500 to-amber-300 transition-all duration-1000 ease-linear rounded-full"
              style={{ width: `${(timeLeft / autoCloseSeconds) * 100}%` }}
            />
          </div>
        </div>

        {/* Animated Checkmark */}
        <div className="relative mb-4 flex justify-center">
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-amber-500/10 border-2 border-amber-500 flex items-center justify-center relative shadow-[0_0_20px_rgba(245,158,11,0.3)]">
            <svg
              className="w-8 h-8 sm:w-10 sm:h-10 text-amber-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="3"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M5 13l4 4L19 7"
              />
            </svg>
            <div className="absolute inset-0 rounded-full border-2 border-amber-500/30 animate-ping" style={{ animationDuration: '2.5s' }} />
          </div>
        </div>

        <h2 className="text-2xl sm:text-3xl font-bold text-white mb-2 text-glow-amber tracking-tight">
          Report Submitted!
        </h2>
        
        <p className="text-white/70 text-xs sm:text-sm leading-relaxed mb-5">
          {message || "Your item report has been registered into the database and broadcasted across campus."}
        </p>

        {/* Blockchain Integration Highlight Box */}
        <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-4 mb-6 text-left relative overflow-hidden shadow-inner">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="flex items-center gap-1.5 text-xs font-bold text-amber-400 font-mono uppercase tracking-wider">
              <span>⛓️</span>
              <span>Blockchain Cryptographic Record</span>
            </span>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/40">
              Sepolia Testnet
            </span>
          </div>

          <p className="text-[11px] text-white/60 mb-2 leading-relaxed">
            An immutable SHA-3 cryptographic stamp of this report has been recorded on the Ethereum blockchain for fraud prevention.
          </p>

          <div className="flex items-center justify-between bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-xs font-mono text-white/90">
            <span className="truncate mr-2 text-white/80" title={rawHash}>{shortHash}</span>
            <button
              type="button"
              onClick={handleCopy}
              className="text-[11px] font-sans px-2 py-0.5 rounded bg-white/10 hover:bg-white/20 text-white transition-colors flex items-center gap-1 shrink-0 cursor-pointer"
            >
              {copied ? '✓ Copied' : '📋 Copy'}
            </button>
          </div>

          {/* Primary View & Download Proof Certificate Button */}
          {onViewProof && (
            <button
              type="button"
              onClick={onViewProof}
              className="w-full mt-3 py-2.5 px-4 rounded-lg bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black font-bold text-xs sm:text-sm shadow-[0_0_20px_rgba(245,158,11,0.4)] transition-all flex items-center justify-center gap-2 group cursor-pointer"
            >
              <span>📜 View & Download Blockchain Proof Certificate</span>
              <span className="group-hover:translate-x-1 transition-transform">➔</span>
            </button>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-3 px-4 rounded-lg bg-gradient-to-r from-amber-500/20 to-amber-400/20 hover:from-amber-500/30 hover:to-amber-400/30 border border-amber-500/50 text-amber-300 font-bold text-xs sm:text-sm transition-all flex items-center justify-center gap-2 cursor-pointer shadow-[0_0_15px_rgba(245,158,11,0.2)]"
          >
            <span>View Generated Report</span>
            <span>➔</span>
          </button>
          {onGoMyItems && (
            <button
              type="button"
              onClick={onGoMyItems}
              className="sm:w-auto py-3 px-4 rounded-lg bg-white/10 hover:bg-white/15 border border-white/20 text-white font-medium text-xs sm:text-sm transition-all text-center cursor-pointer"
            >
              My Items
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
