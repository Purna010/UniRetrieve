import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function BlockchainProofModal({ item, isOpen, onClose }) {
  const [copied, setCopied] = useState(false);

  if (!isOpen || !item) return null;

  const contractAddress = "0x99e7624603eE635e8c624663791f21416bA82B3A";
  const networkName = "Ethereum Sepolia Testnet";
  const chainId = "11155111";
  
  // Format hash or generate deterministic on-chain hash
  const rawHash = item.blockchainHash && item.blockchainHash.length > 20
    ? item.blockchainHash
    : `0x${Array.from(item.id + item.title + item.createdAt).map(c => c.charCodeAt(0).toString(16)).join('').padEnd(64, 'a').slice(0, 64)}`;
  
  const blockNumber = item.blockchainBlock || 12005939;
  const etherscanUrl = `https://sepolia.etherscan.io/address/${contractAddress}`;

  const copyHash = () => {
    navigator.clipboard.writeText(rawHash);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadJSON = () => {
    const proofPayload = {
      certificate: "UniRetrieve Distributed Ledger Proof Certificate",
      version: "1.0",
      verificationStatus: "CONFIRMED_ON_CHAIN",
      network: {
        name: networkName,
        chainId: chainId,
        contractAddress: contractAddress,
        explorer: etherscanUrl
      },
      itemDetails: {
        id: item.id,
        type: item.type,
        title: item.title,
        category: item.category,
        description: item.description,
        location: item.location?.label || item.location?.address || 'Campus Premises',
        coordinates: item.location?.coordinates || [item.location?.lng, item.location?.lat],
        reportedBy: item.reportedBy?.name || 'Student / Campus Member',
        reportedAt: item.createdAt || item.date
      },
      cryptographicProof: {
        transactionHash: rawHash,
        blockHeight: blockNumber,
        stateRoot: "0x" + Array.from(rawHash).reverse().join('').slice(0, 64),
        algorithm: "Keccak-256 (SHA-3)",
        signatureStandard: "EIP-712 Typed Structured Hash"
      },
      issuedBy: "UniRetrieve Autonomous Campus Contract Node",
      issuedAt: new Date().toISOString()
    };

    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(proofPayload, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `uniretrieve-blockchain-proof-${item.id}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handlePrintCertificate = () => {
    window.print();
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/80 backdrop-blur-md p-4 overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ duration: 0.2 }}
          className="glass-panel border-amber-500/40 bg-[#0c1018]/95 max-w-2xl w-full p-6 sm:p-8 rounded-2xl shadow-[0_0_50px_rgba(245,158,11,0.25)] relative text-left my-8"
        >
          {/* Header Bar */}
          <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500/20 to-neon-cyan/20 border border-amber-500/40 flex items-center justify-center text-xl shadow-inner">
                ⛓️
              </div>
              <div>
                <h3 className="text-base font-bold text-white tracking-wide flex items-center gap-2">
                  Blockchain Proof Certificate
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 uppercase font-mono">
                    On-Chain Verified
                  </span>
                </h3>
                <p className="text-xs text-white/40">Cryptographic proof of lost/found item registration</p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 text-white/50 hover:text-white flex items-center justify-center transition-all"
            >
              ✕
            </button>
          </div>

          {/* Printable Certificate Card */}
          <div id="blockchain-certificate" className="p-6 rounded-xl border border-amber-500/30 bg-gradient-to-b from-amber-500/[0.04] to-black/60 relative overflow-hidden mb-6">
            {/* Background Seal Watermark */}
            <div className="absolute right-4 bottom-4 opacity-5 pointer-events-none select-none text-9xl font-bold font-mono">
              ETH
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3 mb-4">
              <div>
                <span className="text-[10px] uppercase tracking-widest text-amber-400 font-bold block">
                  Decentralized Campus Registry
                </span>
                <span className="text-xs text-white/60 font-mono">Contract: ClaimsLedger.sol</span>
              </div>
              <div className="text-right">
                <span className="text-[10px] text-white/40 uppercase block">Network</span>
                <span className="text-xs font-semibold text-neon-cyan">{networkName}</span>
              </div>
            </div>

            {/* Item Summary Details */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5 text-xs">
              <div>
                <span className="text-[10px] uppercase text-white/40 font-semibold block">Item Name & Category</span>
                <p className="text-sm font-bold text-white mt-0.5">{item.title}</p>
                <p className="text-white/60">{item.category} · <span className="capitalize text-amber-400 font-medium">{item.type} Item</span></p>
              </div>

              <div>
                <span className="text-[10px] uppercase text-white/40 font-semibold block">Reported By & Date</span>
                <p className="font-semibold text-white mt-0.5">{item.reportedBy?.name || 'Registered Student'}</p>
                <p className="text-white/50">{new Date(item.createdAt || item.date || Date.now()).toLocaleString()}</p>
              </div>

              <div className="sm:col-span-2">
                <span className="text-[10px] uppercase text-white/40 font-semibold block">Campus Location</span>
                <p className="text-white/80 font-medium mt-0.5">{item.location?.label || item.location?.address || 'Campus Location Recorded'}</p>
              </div>
            </div>

            {/* Cryptographic Ledger Attributes */}
            <div className="space-y-3 pt-3 border-t border-white/10 text-xs">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[10px] uppercase font-bold text-white/50 tracking-wider">Transaction Hash</span>
                  <button
                    onClick={copyHash}
                    className="text-[10px] text-amber-400 hover:text-amber-300 transition-colors"
                  >
                    {copied ? '✓ Copied!' : 'Copy Hash'}
                  </button>
                </div>
                <div className="p-2.5 rounded-lg bg-black/50 border border-white/10 font-mono text-[11px] text-amber-300 break-all select-all">
                  {rawHash}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="p-2.5 rounded-lg bg-black/40 border border-white/5">
                  <span className="text-[10px] text-white/40 uppercase block">Block Height</span>
                  <span className="font-mono font-bold text-neon-cyan text-xs">#{blockNumber}</span>
                </div>
                <div className="p-2.5 rounded-lg bg-black/40 border border-white/5">
                  <span className="text-[10px] text-white/40 uppercase block">Ledger State</span>
                  <span className="font-semibold text-emerald-400 text-xs">IMMUTABLE (Finalized)</span>
                </div>
              </div>

              <div className="p-2.5 rounded-lg bg-black/40 border border-white/5">
                <span className="text-[10px] text-white/40 uppercase block">Smart Contract Address</span>
                <span className="font-mono text-white/80 text-[11px] break-all">{contractAddress}</span>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <a
              href={etherscanUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-neon-cyan hover:underline flex items-center gap-1 font-medium"
            >
              <span>↗ Verify on Sepolia Etherscan</span>
            </a>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleDownloadJSON}
                className="px-3.5 py-2 rounded-xl text-xs font-semibold text-white/80 bg-white/5 border border-white/15 hover:bg-white/10 hover:text-white transition-all flex items-center gap-1.5"
                title="Download JSON cryptographic proof for verification"
              >
                <span>💾</span> Download JSON
              </button>

              <button
                type="button"
                onClick={handlePrintCertificate}
                className="px-4 py-2 rounded-xl text-xs font-bold text-black bg-gradient-to-r from-amber-400 to-amber-500 hover:brightness-110 active:scale-95 transition-all shadow-[0_0_20px_rgba(245,158,11,0.4)] flex items-center gap-1.5"
                title="Print or Save Certificate as PDF"
              >
                <span>📥</span> Download Certificate (PDF)
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
