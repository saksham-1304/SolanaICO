/**
 * Application Constants
 */

export const PROGRAM_ID = process.env.NEXT_PUBLIC_PROGRAM_ID || '';
export const TOKEN_ADDRESS = process.env.NEXT_PUBLIC_TOKEN_ADDRESS || '';
export const TOKEN_NAME = process.env.NEXT_PUBLIC_TOKEN_NAME || 'CK';
export const TOKEN_SUPPLY = parseInt(process.env.NEXT_PUBLIC_TOKEN_SUPPLY || '1000000');
export const TOKEN_PRICE = parseFloat(process.env.NEXT_PUBLIC_TOKEN_PRICE || '0.1');
export const MIN_BALANCE = parseFloat(process.env.NEXT_PUBLIC_MIN_BALANCE || '1');
export const RPC_ENDPOINT = process.env.NEXT_PUBLIC_RPC_ENDPOINT || 'https://api.devnet.solana.com';

/**
 * Smart Contract Constants
 */
export const TOKEN_DECIMALS = 9;
export const LAMPORTS_PER_SOL = 1_000_000_000;
export const MIN_RENT_EXEMPT_BALANCE = 5_000_000; // 0.005 SOL

/**
 * UI Constants
 */
export const ANIMATION_DURATION = 300;
export const MODAL_TRANSITION = 'all duration-300';

/**
 * Error Messages
 */
export const ERROR_MESSAGES = {
  WALLET_NOT_CONNECTED: 'Please connect your wallet first',
  INVALID_AMOUNT: 'Please enter a valid amount',
  INSUFFICIENT_BALANCE: 'Insufficient balance to perform transaction',
  CONTRACT_NOT_INITIALIZED: 'Contract has not been initialized yet',
  INVALID_ADMIN: 'Only admin can perform this action',
  TRANSACTION_FAILED: 'Transaction failed. Please try again',
};

/**
 * Success Messages
 */
export const SUCCESS_MESSAGES = {
  ICO_INITIALIZED: 'ICO initialized successfully',
  TOKEN_DEPOSITED: 'Token deposited successfully',
  TOKEN_PURCHASED: 'Tokens purchased successfully',
  WALLET_CONNECTED: 'Wallet connected successfully',
};
