import React, { useState } from 'react';
import { FiUpload, FiPlay, FiInfo } from 'react-icons/fi';

export default function AdminPanel({ icoData, amount, setAmount, onDeposit, onCreate, loading }) {
  const [activeTab, setActiveTab] = useState('deposit');

  return (
    <div className="space-y-4">
      <h3 className="text-sm font-bold text-purple-400 uppercase tracking-wider">Admin Controls</h3>

      {/* Tabs */}
      <div className="flex gap-2">
        <button
          onClick={() => setActiveTab('deposit')}
          className={`flex-1 text-xs font-semibold py-2 rounded-lg transition-colors ${
            activeTab === 'deposit'
              ? 'bg-purple-600 text-white'
              : 'bg-gray-800 text-gray-400 hover:text-white'
          }`}
        >
          Deposit Tokens
        </button>
        {onCreate && (
          <button
            onClick={() => setActiveTab('initialize')}
            className={`flex-1 text-xs font-semibold py-2 rounded-lg transition-colors ${
              activeTab === 'initialize'
                ? 'bg-purple-600 text-white'
                : 'bg-gray-800 text-gray-400 hover:text-white'
            }`}
          >
            Re-Initialize
          </button>
        )}
      </div>

      {/* Deposit Tab */}
      {activeTab === 'deposit' && (
        <div className="space-y-3">
          <div>
            <label className="block text-xs text-gray-500 mb-1">Amount to Deposit</label>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Enter token amount"
              min="1"
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2.5 text-white text-sm focus:outline-none focus:border-purple-500 transition-colors"
            />
          </div>
          <button
            onClick={onDeposit}
            disabled={loading || !amount}
            className="w-full flex items-center justify-center gap-2 bg-purple-600 hover:bg-purple-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold py-2.5 rounded-lg text-sm transition-colors"
          >
            <FiUpload className="text-sm" />
            {loading ? 'Processing...' : 'Deposit Tokens'}
          </button>
        </div>
      )}

      {/* Initialize Tab */}
      {activeTab === 'initialize' && onCreate && (
        <div className="space-y-3">
          <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-lg p-3">
            <div className="flex items-start gap-2">
              <FiInfo className="text-yellow-500 mt-0.5 flex-shrink-0" />
              <p className="text-xs text-yellow-400/80 leading-relaxed">
                This will create a new ICO vault. Only use this if the contract has not been initialized.
              </p>
            </div>
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">Initial Token Amount</label>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Enter initial supply"
              min="1"
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2.5 text-white text-sm focus:outline-none focus:border-purple-500 transition-colors"
            />
          </div>
          <button
            onClick={onCreate}
            disabled={loading || !amount}
            className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold py-2.5 rounded-lg text-sm transition-all"
          >
            <FiPlay className="text-sm" />
            {loading ? 'Processing...' : 'Initialize Contract'}
          </button>
        </div>
      )}

      {/* ICO Stats */}
      {icoData && (
        <div className="bg-gray-800/30 rounded-lg p-3 space-y-1.5 text-xs">
          <div className="flex justify-between">
            <span className="text-gray-500">Admin</span>
            <span className="font-mono text-gray-400 truncate ml-2 max-w-[140px]">
              {icoData.admin?.toString()}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">Total Available</span>
            <span className="text-gray-300">{Number(icoData.totalTokens || 0).toLocaleString()}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">Total Sold</span>
            <span className="text-gray-300">{Number(icoData.tokensSold || 0).toLocaleString()}</span>
          </div>
        </div>
      )}

      <div className="text-xs text-gray-600 flex items-center gap-1.5 px-1">
        <FiInfo className="flex-shrink-0" />
        <span>Admin-only operations. Deposited tokens become available for purchase.</span>
      </div>
    </div>
  );
}
