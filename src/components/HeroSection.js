import React, { useState, useMemo } from 'react';
import {
  FiDollarSign,
  FiTrendingUp,
  FiCheck,
  FiShield,
  FiZap,
  FiLock,
  FiGlobe,
  FiUsers,
  FiStar,
  FiGithub,
  FiTwitter,
  FiMessageCircle,
} from 'react-icons/fi';
import AdminPanel from './AdminPanel';

const TOKEN_NAME = process.env.NEXT_PUBLIC_TOKEN_NAME || 'CK';
const TOKEN_SUPPLY = parseInt(process.env.NEXT_PUBLIC_TOKEN_SUPPLY || '1000000');
const TOKEN_PRICE = parseFloat(process.env.NEXT_PUBLIC_TOKEN_PRICE || '0.1');

// Static data
const PARTNERS = [
  { name: 'Solana', color: '#9945FF' },
  { name: 'Phantom', color: '#AB9FF2' },
  { name: 'Raydium', color: '#58D3DA' },
  { name: 'Serum', color: '#3BCEAC' },
  { name: 'Jupiter', color: '#C7F464' },
  { name: 'Marinade', color: '#5CB68B' },
];

const ROADMAP = [
  {
    phase: 'Phase 1',
    title: 'Foundation',
    date: 'Q1 2025',
    items: ['Token creation & smart contract', 'Website launch', 'Community building', 'Pre-sale stage 1'],
    active: true,
  },
  {
    phase: 'Phase 2',
    title: 'Growth',
    date: 'Q2 2025',
    items: ['DEX listing (Raydium)', 'Marketing campaign', 'Staking platform', 'Pre-sale stage 2'],
    active: false,
  },
  {
    phase: 'Phase 3',
    title: 'Expansion',
    date: 'Q3 2025',
    items: ['CEX listings', 'Cross-chain bridge', 'Governance DAO', 'DeFi integrations'],
    active: false,
  },
  {
    phase: 'Phase 4',
    title: 'Ecosystem',
    date: 'Q4 2025',
    items: ['NFT marketplace', 'Mobile app', 'Enterprise partnerships', 'Global expansion'],
    active: false,
  },
];

const FEATURES = [
  {
    icon: FiShield,
    title: 'Secure & Audited',
    description: 'Smart contract audited by leading blockchain security firms. Your funds are safe.',
  },
  {
    icon: FiZap,
    title: 'Lightning Fast',
    description: 'Built on Solana for sub-second transaction finality and minimal gas fees.',
  },
  {
    icon: FiLock,
    title: 'Transparent Vesting',
    description: 'Token distribution follows a clear vesting schedule for long-term sustainability.',
  },
  {
    icon: FiGlobe,
    title: 'Global Access',
    description: 'Participate from anywhere in the world. No geographic restrictions.',
  },
  {
    icon: FiUsers,
    title: 'Community Driven',
    description: 'Governance by token holders. Community votes on key project decisions.',
  },
  {
    icon: FiStar,
    title: 'Reward System',
    description: 'Earn rewards through staking and referral programs from day one.',
  },
];

const TOKENOMICS = [
  { label: 'Token Name', value: TOKEN_NAME },
  { label: 'Token Symbol', value: `$${TOKEN_NAME}` },
  { label: 'Blockchain', value: 'Solana (SPL)' },
  { label: 'Total Supply', value: `${TOKEN_SUPPLY.toLocaleString()} ${TOKEN_NAME}` },
  { label: 'Pre-Sale Price', value: `${TOKEN_PRICE} SOL` },
  { label: 'Decimals', value: '9' },
];

const ALLOCATION = [
  { label: 'Pre-Sale', pct: 40, color: 'from-purple-500 to-purple-600' },
  { label: 'Liquidity Pool', pct: 25, color: 'from-pink-500 to-pink-600' },
  { label: 'Team & Advisors', pct: 15, color: 'from-blue-500 to-blue-600' },
  { label: 'Marketing', pct: 10, color: 'from-green-500 to-green-600' },
  { label: 'Reserve', pct: 10, color: 'from-yellow-500 to-yellow-600' },
];

export default function HeroSection({
  icoData,
  userTokenBalance,
  solBalance,
  isAdmin,
  amount,
  setAmount,
  onBuy,
  onCreate,
  onDeposit,
  loading,
  publicKey,
}) {
  const [showModal, setShowModal] = useState(false);

  const calculatePercentage = useMemo(() => {
    if (!icoData) return 0;
    const sold = Number(icoData.tokensSold || 0);
    const total = Number(icoData.totalTokens || 0);
    if (total + sold === 0) return 0;
    return (sold / (total + sold)) * 100;
  }, [icoData]);

  const estimatedCost = useMemo(() => {
    if (!amount || parseFloat(amount) <= 0) return '0';
    return (parseFloat(amount) * TOKEN_PRICE).toFixed(4);
  }, [amount]);

  const getButtonMessage = () => {
    if (!amount || parseFloat(amount) <= 0) return 'Enter Amount';
    if (!icoData) return 'Initialize Contract';
    return `Buy ${amount} ${TOKEN_NAME}`;
  };

  const formatAddress = (addr) => {
    if (!addr) return '';
    const s = addr.toString();
    return `${s.slice(0, 4)}...${s.slice(-4)}`;
  };

  return (
    <div className="bg-dark text-white">
      {/* ====== HERO / BUY SECTION ====== */}
      <section id="home" className="py-16 md:py-24 px-4">
        <div className="container mx-auto max-w-6xl">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            {/* Left Side - Info */}
            <div className="space-y-8">
              <div>
                <span className="inline-block px-4 py-1 rounded-full text-xs font-semibold bg-purple-500/20 text-purple-400 border border-purple-500/30 mb-4">
                  STAGE 1 PRE-SALE LIVE
                </span>
                <h1 className="text-4xl md:text-6xl font-bold mb-4 gradient-text leading-tight">
                  {TOKEN_NAME} Token<br />Pre-Sale
                </h1>
                <p className="text-lg text-gray-400 leading-relaxed">
                  Get in early at the lowest price. Secure your {TOKEN_NAME} tokens before the public sale begins.
                  Built on Solana for blazing fast transactions.
                </p>
              </div>

              <div className="space-y-3">
                {['Limited Pre-Sale Supply', 'Exclusive Early-Bird Benefits', 'Referral Reward Program', 'Staking Rewards Coming Soon'].map((item) => (
                  <div key={item} className="flex items-center space-x-3">
                    <div className="w-5 h-5 rounded-full bg-green-500/20 flex items-center justify-center flex-shrink-0">
                      <FiCheck className="text-green-400 text-xs" />
                    </div>
                    <span className="text-gray-300">{item}</span>
                  </div>
                ))}
              </div>

              {publicKey && (
                <div className="flex items-center gap-4 flex-wrap">
                  <div className="bg-gray-800/60 border border-gray-700 rounded-lg px-4 py-2 text-sm">
                    <span className="text-gray-400">Wallet: </span>
                    <span className="text-white font-mono">{formatAddress(publicKey)}</span>
                  </div>
                  {solBalance && (
                    <div className="bg-gray-800/60 border border-gray-700 rounded-lg px-4 py-2 text-sm">
                      <span className="text-gray-400">Balance: </span>
                      <span className="text-white font-bold">{solBalance} SOL</span>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Right Side - Buy Component */}
            <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 md:p-8 shadow-2xl shadow-purple-500/5">
              <div className="space-y-5">
                {/* Price Row */}
                <div className="flex justify-between items-center pb-4 border-b border-gray-800">
                  <div>
                    <p className="text-xs text-gray-500 uppercase tracking-wider">Current Price</p>
                    <p className="text-2xl font-bold text-white">{TOKEN_PRICE} SOL</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-gray-500 uppercase tracking-wider">Next Stage</p>
                    <p className="text-2xl font-bold text-gray-400">{(TOKEN_PRICE * 1.5).toFixed(2)} SOL</p>
                  </div>
                </div>

                {/* Progress */}
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Sale Progress</span>
                    <span className="text-white font-semibold">{calculatePercentage.toFixed(1)}%</span>
                  </div>
                  <div className="progress-bar">
                    <div className="progress-fill" style={{ width: `${Math.min(calculatePercentage, 100)}%` }} />
                  </div>
                </div>

                {/* Stats */}
                {icoData && (
                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-gray-800/50 border border-gray-700/50 p-3 rounded-lg">
                      <p className="text-xs text-gray-500">Tokens Sold</p>
                      <p className="text-lg font-bold">{Number(icoData.tokensSold || 0).toLocaleString()}</p>
                    </div>
                    <div className="bg-gray-800/50 border border-gray-700/50 p-3 rounded-lg">
                      <p className="text-xs text-gray-500">Remaining</p>
                      <p className="text-lg font-bold">{Number(icoData.totalTokens || 0).toLocaleString()}</p>
                    </div>
                  </div>
                )}

                {/* Token Balance */}
                {userTokenBalance && parseFloat(userTokenBalance) > 0 && (
                  <div className="bg-purple-500/10 border border-purple-500/20 rounded-lg px-4 py-2 flex justify-between items-center">
                    <span className="text-sm text-purple-300">Your {TOKEN_NAME} Balance</span>
                    <span className="font-bold text-purple-200">{parseFloat(userTokenBalance).toLocaleString()}</span>
                  </div>
                )}

                {/* Input */}
                <div>
                  <label className="block text-xs text-gray-500 uppercase tracking-wider mb-1">
                    Quantity ({TOKEN_NAME} Tokens)
                  </label>
                  <input
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="Enter quantity"
                    min="1"
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-colors"
                  />
                </div>

                {/* Cost Display */}
                <div className="flex justify-between items-center bg-gray-800/40 rounded-lg px-4 py-3">
                  <span className="text-sm text-gray-400">You Pay</span>
                  <span className="text-lg font-bold">
                    <FiDollarSign className="inline text-purple-400 mr-1" />
                    {estimatedCost} SOL
                  </span>
                </div>

                {/* Buy Button */}
                <button
                  onClick={!icoData ? onCreate : onBuy}
                  disabled={loading || !publicKey}
                  className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-3.5 rounded-xl transition-all duration-300 transform hover:scale-[1.02] active:scale-[0.98] shadow-lg shadow-purple-500/20"
                >
                  {loading ? (
                    <span className="flex items-center justify-center gap-2">
                      <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                      </svg>
                      Processing...
                    </span>
                  ) : !publicKey ? (
                    'Connect Wallet'
                  ) : (
                    getButtonMessage()
                  )}
                </button>

                {/* ICO Details Button */}
                <button
                  onClick={() => setShowModal(true)}
                  className="w-full border border-gray-700 text-gray-300 hover:border-purple-500 hover:text-purple-400 font-semibold py-2.5 rounded-xl transition-all duration-300"
                >
                  ICO Details
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ====== PARTNERS SECTION ====== */}
      <section className="py-16 px-4 border-t border-gray-800/50">
        <div className="container mx-auto max-w-6xl">
          <p className="text-center text-sm text-gray-500 uppercase tracking-widest mb-10">
            Trusted By Leading Partners
          </p>
          <div className="grid grid-cols-3 md:grid-cols-6 gap-6">
            {PARTNERS.map((partner) => (
              <div
                key={partner.name}
                className="group flex items-center justify-center p-4 rounded-xl border border-gray-800/50 bg-gray-900/30 hover:border-purple-500/50 hover:bg-gray-800/50 transition-all duration-300 cursor-pointer"
              >
                <span
                  className="text-sm font-bold text-gray-500 group-hover:text-white transition-colors duration-300"
                  style={{ '--partner-color': partner.color }}
                >
                  {partner.name}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ====== ABOUT SECTION ====== */}
      <section id="about" className="py-20 px-4">
        <div className="container mx-auto max-w-6xl">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-purple-500/20 text-purple-400 border border-purple-500/30 mb-4">
                ABOUT
              </span>
              <h2 className="text-3xl md:text-4xl font-bold mb-6">
                About <span className="gradient-text">{TOKEN_NAME} Token</span>
              </h2>
              <p className="text-gray-400 leading-relaxed mb-4">
                {TOKEN_NAME} Token is a next-generation utility token built on the Solana blockchain.
                Designed for speed, low cost, and scalability, {TOKEN_NAME} powers a growing ecosystem
                of decentralized applications and DeFi protocols.
              </p>
              <p className="text-gray-400 leading-relaxed mb-6">
                Our mission is to democratize access to decentralized finance by providing
                an easy-to-use, secure, and fast token that bridges the gap between traditional
                finance and the world of Web3.
              </p>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-gray-800/50 border border-gray-700/50 rounded-lg p-4">
                  <FiTrendingUp className="text-purple-400 text-xl mb-2" />
                  <p className="text-sm text-gray-500">Network</p>
                  <p className="font-bold">Solana</p>
                </div>
                <div className="bg-gray-800/50 border border-gray-700/50 rounded-lg p-4">
                  <FiZap className="text-purple-400 text-xl mb-2" />
                  <p className="text-sm text-gray-500">TPS</p>
                  <p className="font-bold">65,000+</p>
                </div>
                <div className="bg-gray-800/50 border border-gray-700/50 rounded-lg p-4">
                  <FiDollarSign className="text-purple-400 text-xl mb-2" />
                  <p className="text-sm text-gray-500">Avg Tx Fee</p>
                  <p className="font-bold">&lt; $0.001</p>
                </div>
                <div className="bg-gray-800/50 border border-gray-700/50 rounded-lg p-4">
                  <FiShield className="text-purple-400 text-xl mb-2" />
                  <p className="text-sm text-gray-500">Security</p>
                  <p className="font-bold">Audited</p>
                </div>
              </div>
            </div>
            <div className="relative">
              <div className="aspect-square rounded-2xl bg-gradient-to-br from-purple-500/20 to-pink-500/20 border border-gray-800 flex items-center justify-center">
                <div className="text-center">
                  <div className="text-8xl font-black gradient-text mb-4">{TOKEN_NAME}</div>
                  <p className="text-gray-400">Solana SPL Token</p>
                  <p className="text-sm text-gray-500 mt-2">Token Standard v2024</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ====== TOKENOMICS SECTION ====== */}
      <section id="tokenomics" className="py-20 px-4 border-t border-gray-800/50">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-12">
            <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-purple-500/20 text-purple-400 border border-purple-500/30 mb-4">
              TOKENOMICS
            </span>
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Token <span className="gradient-text">Distribution</span>
            </h2>
            <p className="text-gray-400 max-w-2xl mx-auto">
              A transparent and balanced token distribution model designed for long-term sustainability and growth.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-12">
            {/* Token Details Table */}
            <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
              <div className="p-4 border-b border-gray-800 bg-gray-800/30">
                <h3 className="font-bold text-lg">Token Details</h3>
              </div>
              <div className="divide-y divide-gray-800">
                {TOKENOMICS.map((item) => (
                  <div key={item.label} className="flex justify-between px-5 py-3.5">
                    <span className="text-gray-400">{item.label}</span>
                    <span className="font-semibold">{item.value}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Allocation Bars */}
            <div className="space-y-4">
              <h3 className="font-bold text-lg mb-6">Allocation Breakdown</h3>
              {ALLOCATION.map((item) => (
                <div key={item.label} className="space-y-1.5">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-300">{item.label}</span>
                    <span className="text-gray-400 font-semibold">{item.pct}%</span>
                  </div>
                  <div className="h-3 w-full bg-gray-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full bg-gradient-to-r ${item.color} rounded-full transition-all duration-1000`}
                      style={{ width: `${item.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ====== ROADMAP SECTION ====== */}
      <section id="roadmap" className="py-20 px-4">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-12">
            <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-purple-500/20 text-purple-400 border border-purple-500/30 mb-4">
              ROADMAP
            </span>
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Project <span className="gradient-text">Roadmap</span>
            </h2>
            <p className="text-gray-400 max-w-2xl mx-auto">
              Our development journey mapped out across key milestones and deliverables.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {ROADMAP.map((phase) => (
              <div
                key={phase.phase}
                className={`relative rounded-2xl p-6 border transition-all duration-300 ${
                  phase.active
                    ? 'bg-gradient-to-b from-purple-500/10 to-transparent border-purple-500/50 shadow-lg shadow-purple-500/10'
                    : 'bg-gray-900/50 border-gray-800 hover:border-gray-700'
                }`}
              >
                <div className="flex items-center justify-between mb-4">
                  <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                    phase.active
                      ? 'bg-purple-500/30 text-purple-300'
                      : 'bg-gray-800 text-gray-500'
                  }`}>
                    {phase.phase}
                  </span>
                  <span className="text-xs text-gray-500">{phase.date}</span>
                </div>
                <h3 className={`text-lg font-bold mb-3 ${phase.active ? 'text-white' : 'text-gray-300'}`}>
                  {phase.title}
                </h3>
                <ul className="space-y-2">
                  {phase.items.map((item) => (
                    <li key={item} className="flex items-start gap-2 text-sm">
                      <FiCheck className={`mt-0.5 flex-shrink-0 ${phase.active ? 'text-purple-400' : 'text-gray-600'}`} />
                      <span className={phase.active ? 'text-gray-300' : 'text-gray-500'}>{item}</span>
                    </li>
                  ))}
                </ul>
                {phase.active && (
                  <div className="absolute -top-px left-6 right-6 h-0.5 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full" />
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ====== FEATURES SECTION ====== */}
      <section className="py-20 px-4 border-t border-gray-800/50">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-12">
            <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-purple-500/20 text-purple-400 border border-purple-500/30 mb-4">
              FEATURES
            </span>
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Why Choose <span className="gradient-text">{TOKEN_NAME}</span>
            </h2>
            <p className="text-gray-400 max-w-2xl mx-auto">
              Built with the latest technology and designed for the future of decentralized finance.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map((feature) => {
              const Icon = feature.icon;
              return (
                <div
                  key={feature.title}
                  className="group bg-gray-900/50 border border-gray-800 hover:border-purple-500/50 rounded-2xl p-6 transition-all duration-300 hover:shadow-lg hover:shadow-purple-500/5"
                >
                  <div className="w-12 h-12 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center mb-4 group-hover:bg-purple-500/20 transition-colors">
                    <Icon className="text-purple-400 text-xl" />
                  </div>
                  <h3 className="text-lg font-bold mb-2">{feature.title}</h3>
                  <p className="text-gray-400 text-sm leading-relaxed">{feature.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ====== FOOTER ====== */}
      <footer className="border-t border-gray-800 py-12 px-4">
        <div className="container mx-auto max-w-6xl">
          <div className="grid md:grid-cols-4 gap-8 mb-10">
            <div className="md:col-span-2">
              <h3 className="text-2xl font-bold gradient-text mb-3">{TOKEN_NAME} Token</h3>
              <p className="text-gray-500 text-sm leading-relaxed max-w-sm">
                A next-generation SPL token on Solana. Fast, secure, and designed for the
                future of decentralized finance.
              </p>
              <div className="flex gap-3 mt-4">
                <a href="#" className="w-9 h-9 rounded-lg bg-gray-800 border border-gray-700 flex items-center justify-center text-gray-400 hover:text-white hover:border-purple-500 transition-all">
                  <FiTwitter className="text-sm" />
                </a>
                <a href="#" className="w-9 h-9 rounded-lg bg-gray-800 border border-gray-700 flex items-center justify-center text-gray-400 hover:text-white hover:border-purple-500 transition-all">
                  <FiGithub className="text-sm" />
                </a>
                <a href="#" className="w-9 h-9 rounded-lg bg-gray-800 border border-gray-700 flex items-center justify-center text-gray-400 hover:text-white hover:border-purple-500 transition-all">
                  <FiMessageCircle className="text-sm" />
                </a>
              </div>
            </div>
            <div>
              <h4 className="text-sm font-semibold text-gray-300 uppercase tracking-wider mb-4">Quick Links</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#home" className="text-gray-500 hover:text-purple-400 transition-colors">Home</a></li>
                <li><a href="#about" className="text-gray-500 hover:text-purple-400 transition-colors">About</a></li>
                <li><a href="#tokenomics" className="text-gray-500 hover:text-purple-400 transition-colors">Tokenomics</a></li>
                <li><a href="#roadmap" className="text-gray-500 hover:text-purple-400 transition-colors">Roadmap</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-sm font-semibold text-gray-300 uppercase tracking-wider mb-4">Resources</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="text-gray-500 hover:text-purple-400 transition-colors">Documentation</a></li>
                <li><a href="#" className="text-gray-500 hover:text-purple-400 transition-colors">Whitepaper</a></li>
                <li><a href="#" className="text-gray-500 hover:text-purple-400 transition-colors">Smart Contract</a></li>
                <li><a href="#" className="text-gray-500 hover:text-purple-400 transition-colors">Audit Report</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 pt-6 flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-gray-600 text-xs">
              &copy; {new Date().getFullYear()} {TOKEN_NAME} Token. All rights reserved.
            </p>
            <p className="text-gray-600 text-xs">
              Built on Solana | Powered by Anchor Framework
            </p>
          </div>
        </div>
      </footer>

      {/* ====== ICO DETAILS MODAL ====== */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold">ICO Details</h2>
              <button
                onClick={() => setShowModal(false)}
                className="w-8 h-8 rounded-lg bg-gray-800 border border-gray-700 flex items-center justify-center text-gray-400 hover:text-white hover:border-red-500 transition-all"
              >
                &times;
              </button>
            </div>

            {icoData ? (
              <div className="space-y-4">
                <div className="bg-gray-800/30 rounded-lg p-4 space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-500 text-sm">Program ID</span>
                    <span className="text-sm font-mono text-gray-300 truncate ml-4 max-w-[180px]">
                      {process.env.NEXT_PUBLIC_PROGRAM_ID}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500 text-sm">Token Mint</span>
                    <span className="text-sm font-mono text-gray-300 truncate ml-4 max-w-[180px]">
                      {process.env.NEXT_PUBLIC_TOKEN_ADDRESS}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500 text-sm">Your {TOKEN_NAME} Balance</span>
                    <span className="font-semibold">
                      {userTokenBalance ? parseFloat(userTokenBalance).toLocaleString() : '0'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500 text-sm">Available Tokens</span>
                    <span className="font-semibold">{Number(icoData.totalTokens || 0).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500 text-sm">Tokens Sold</span>
                    <span className="font-semibold">{Number(icoData.tokensSold || 0).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500 text-sm">Price Per Token</span>
                    <span className="font-semibold">{TOKEN_PRICE} SOL</span>
                  </div>
                </div>

                {/* Progress */}
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Sale Progress</span>
                    <span className="font-semibold">{calculatePercentage.toFixed(1)}%</span>
                  </div>
                  <div className="progress-bar">
                    <div className="progress-fill" style={{ width: `${Math.min(calculatePercentage, 100)}%` }} />
                  </div>
                </div>

                {/* Admin Panel */}
                {isAdmin && (
                  <div className="mt-4 pt-4 border-t border-gray-700">
                    <AdminPanel
                      icoData={icoData}
                      amount={amount}
                      setAmount={setAmount}
                      onDeposit={onDeposit}
                      onCreate={onCreate}
                      loading={loading}
                    />
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-10">
                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-purple-500/10 border border-purple-500/20 flex items-center justify-center">
                  <FiDollarSign className="text-purple-400 text-2xl" />
                </div>
                <p className="text-gray-300 font-semibold mb-2">Contract Not Initialized</p>
                <p className="text-sm text-gray-500">
                  Connect as admin and enter an amount, then click &quot;Initialize Contract&quot; to begin the ICO.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
