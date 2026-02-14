import { PublicKey } from '@solana/web3.js';
import { BN } from 'bn.js';
import { TOKEN_DECIMALS, LAMPORTS_PER_SOL } from './constants';

/**
 * Convert tokens to smallest unit (with decimals)
 */
export function toSmallestUnit(amount, decimals = TOKEN_DECIMALS) {
  if (!amount) return new BN(0);
  return new BN(amount).mul(new BN(10).pow(new BN(decimals)));
}

/**
 * Convert from smallest unit to tokens
 */
export function fromSmallestUnit(amount, decimals = TOKEN_DECIMALS) {
  if (!amount) return '0';
  const bn = new BN(amount);
  const divisor = new BN(10).pow(new BN(decimals));
  return bn.div(divisor).toString();
}

/**
 * Format wallet address (show first and last 6 characters)
 */
export function formatWalletAddress(address) {
  if (!address) return '';
  return `${address.substring(0, 6)}...${address.substring(address.length - 6)}`;
}

/**
 * Format number with commas
 */
export function formatNumber(num) {
  if (!num) return '0';
  return parseFloat(num).toLocaleString('en-US', {
    maximumFractionDigits: 2,
    minimumFractionDigits: 0,
  });
}

/**
 * Validate Solana address
 */
export function isValidSolanaAddress(address) {
  try {
    new PublicKey(address);
    return true;
  } catch (error) {
    return false;
  }
}

/**
 * Calculate transaction fee estimate
 */
export function estimateTransactionFee() {
  return 5_000_000; // 0.005 SOL as buffer
}

/**
 * Calculate percentage
 */
export function calculatePercentage(sold, total) {
  if (total === 0) return 0;
  return ((sold / total) * 100).toFixed(2);
}

/**
 * Validate amount input
 */
export function validateAmount(amount) {
  if (!amount || isNaN(amount) || parseFloat(amount) <= 0) {
    return false;
  }
  return true;
}

/**
 * Convert SOL to Lamports
 */
export function solToLamports(sol) {
  return new BN(sol).mul(new BN(LAMPORTS_PER_SOL));
}

/**
 * Convert Lamports to SOL
 */
export function lamportsToSol(lamports) {
  return new BN(lamports).div(new BN(LAMPORTS_PER_SOL)).toNumber();
}

/**
 * Sleep function for delays
 */
export function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Get explorer URL for transaction or account
 */
export function getExplorerUrl(address, network = 'devnet') {
  return `https://solscan.io/account/${address}?cluster=${network}`;
}

/**
 * Get transaction explorer URL
 */
export function getTxExplorerUrl(txHash, network = 'devnet') {
  return `https://solscan.io/tx/${txHash}?cluster=${network}`;
}
