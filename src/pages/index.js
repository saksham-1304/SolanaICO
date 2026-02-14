import React, { useState, useEffect, useCallback } from 'react';
import { useConnection, useWallet } from '@solana/wallet-adapter-react';
import {
  PublicKey,
  SystemProgram,
  SYSVAR_RENT_PUBKEY,
  Transaction,
} from '@solana/web3.js';
import {
  TOKEN_PROGRAM_ID,
  getAssociatedTokenAddress,
  createAssociatedTokenAccountInstruction,
  getAccount,
} from '@solana/spl-token';
import * as anchor from '@coral-xyz/anchor';
import { BN } from 'bn.js';
import IDL from '../lib/idl.json';
import Navbar from '../components/Navbar';
import HeroSection from '../components/HeroSection';

const PROGRAM_ID_STR = process.env.NEXT_PUBLIC_PROGRAM_ID || 'PROGRAM_ID_PLACEHOLDER';
const TOKEN_ADDRESS_STR = process.env.NEXT_PUBLIC_TOKEN_ADDRESS || 'TOKEN_ADDRESS_PLACEHOLDER';
const TOKEN_PRICE = parseFloat(process.env.NEXT_PUBLIC_TOKEN_PRICE || '0.1');

export default function Home() {
  const { connection } = useConnection();
  const wallet = useWallet();
  const { publicKey, sendTransaction } = wallet;

  const [loading, setLoading] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [icoData, setIcoData] = useState(null);
  const [amount, setAmount] = useState('');
  const [userTokenBalance, setUserTokenBalance] = useState(null);
  const [solBalance, setSolBalance] = useState(null);

  const programId = new PublicKey(PROGRAM_ID_STR);
  const tokenId = new PublicKey(TOKEN_ADDRESS_STR);

  // ===== Get Anchor Program =====
  const getProgram = useCallback(() => {
    if (!wallet?.adapter) return null;
    const provider = new anchor.AnchorProvider(connection, wallet.adapter, {
      commitment: 'confirmed',
    });
    return new anchor.Program(IDL, programId, provider);
  }, [connection, wallet?.adapter]);

  // ===== Check if connected wallet is admin =====
  const checkIfAdmin = useCallback(async () => {
    try {
      const program = getProgram();
      if (!program || !publicKey) return;

      const [dataPDA] = PublicKey.findProgramAddressSync(
        [Buffer.from('ico_data')],
        programId
      );

      try {
        const data = await program.account.icoData.fetch(dataPDA);
        setIsAdmin(data.admin.equals(publicKey));
      } catch (err) {
        // PDA doesn't exist yet - check all accounts
        const accounts = await program.account.icoData.all();
        if (accounts.length === 0) {
          // No ICO initialized yet - first user can be admin
          setIsAdmin(true);
        } else {
          setIsAdmin(accounts[0].account.admin.equals(publicKey));
        }
      }
    } catch (error) {
      console.error('Error checking admin:', error);
      setIsAdmin(false);
    }
  }, [getProgram, publicKey]);

  // ===== Fetch ICO contract data =====
  const fetchIcoData = useCallback(async () => {
    try {
      const program = getProgram();
      if (!program) return;

      const [dataPDA] = PublicKey.findProgramAddressSync(
        [Buffer.from('ico_data')],
        programId
      );

      try {
        const data = await program.account.icoData.fetch(dataPDA);
        setIcoData(data);
      } catch (err) {
        const accounts = await program.account.icoData.all();
        if (accounts.length > 0) {
          setIcoData(accounts[0].account);
        }
      }
    } catch (error) {
      console.error('Error fetching ICO data:', error);
    }
  }, [getProgram]);

  // ===== Fetch user's token balance =====
  const fetchUserTokenBalance = useCallback(async () => {
    try {
      if (!publicKey) return;
      const userAta = await getAssociatedTokenAddress(tokenId, publicKey);

      try {
        const account = await getAccount(connection, userAta);
        const balance = Number(account.amount) / Math.pow(10, 9);
        setUserTokenBalance(balance.toString());
      } catch (err) {
        setUserTokenBalance('0');
      }
    } catch (error) {
      console.error('Error fetching token balance:', error);
      setUserTokenBalance('0');
    }
  }, [publicKey, connection]);

  // ===== Fetch SOL balance =====
  const fetchSolBalance = useCallback(async () => {
    try {
      if (!publicKey) return;
      const balance = await connection.getBalance(publicKey);
      setSolBalance((balance / 1_000_000_000).toFixed(4));
    } catch (error) {
      console.error('Error fetching SOL balance:', error);
    }
  }, [publicKey, connection]);

  // ===== useEffect: fetch data on wallet change =====
  useEffect(() => {
    if (publicKey) {
      checkIfAdmin();
      fetchIcoData();
      fetchUserTokenBalance();
      fetchSolBalance();
    } else {
      setIsAdmin(false);
      setIcoData(null);
      setUserTokenBalance(null);
      setSolBalance(null);
    }
  }, [publicKey, checkIfAdmin, fetchIcoData, fetchUserTokenBalance, fetchSolBalance]);

  // ===== Initialize ICO contract & deposit initial tokens =====
  const createIcoAt = useCallback(async () => {
    try {
      if (!amount || parseInt(amount) <= 0) {
        alert('Please enter a valid amount');
        return;
      }

      setLoading(true);
      const program = getProgram();
      if (!program) return;

      const [icoAtaPDA] = PublicKey.findProgramAddressSync(
        [Buffer.from('ico_mint'), tokenId.toBuffer()],
        programId
      );

      const [dataPDA] = PublicKey.findProgramAddressSync(
        [Buffer.from('ico_data')],
        programId
      );

      const adminAta = await getAssociatedTokenAddress(tokenId, publicKey);

      await program.methods
        .createIcoAt(new BN(amount))
        .accounts({
          icoAta: icoAtaPDA,
          icoData: dataPDA,
          icoMint: tokenId,
          adminAta: adminAta,
          admin: publicKey,
          systemProgram: SystemProgram.programId,
          tokenProgram: TOKEN_PROGRAM_ID,
          rent: SYSVAR_RENT_PUBKEY,
        })
        .rpc();

      alert('ICO initialized successfully!');
      await fetchIcoData();
      await fetchSolBalance();
      await fetchUserTokenBalance();
      setAmount('');
    } catch (error) {
      console.error('Error initializing ICO:', error);
      alert(`Error initializing ICO: ${error.message}`);
    } finally {
      setLoading(false);
    }
  }, [amount, getProgram, publicKey, tokenId, fetchIcoData, fetchSolBalance, fetchUserTokenBalance]);

  // ===== Deposit more tokens into ICO contract (admin only) =====
  const depositIcoToken = useCallback(async () => {
    try {
      if (!amount || parseInt(amount) <= 0) {
        alert('Please enter a valid amount');
        return;
      }

      setLoading(true);
      const program = getProgram();
      if (!program) return;

      const [icoAtaPDA] = PublicKey.findProgramAddressSync(
        [Buffer.from('ico_mint'), tokenId.toBuffer()],
        programId
      );

      const [dataPDA] = PublicKey.findProgramAddressSync(
        [Buffer.from('ico_data')],
        programId
      );

      const adminAta = await getAssociatedTokenAddress(tokenId, publicKey);

      await program.methods
        .depositIcoToken(new BN(amount))
        .accounts({
          icoAta: icoAtaPDA,
          data: dataPDA,
          icoMint: tokenId,
          adminAta: adminAta,
          admin: publicKey,
          tokenProgram: TOKEN_PROGRAM_ID,
        })
        .rpc();

      alert('Token deposited successfully!');
      await fetchIcoData();
      await fetchUserTokenBalance();
      setAmount('');
    } catch (error) {
      console.error('Error depositing token:', error);
      alert(`Error depositing: ${error.message}`);
    } finally {
      setLoading(false);
    }
  }, [amount, getProgram, publicKey, tokenId, fetchIcoData, fetchUserTokenBalance]);

  // ===== Buy tokens (user) =====
  const buyToken = useCallback(async () => {
    try {
      if (!amount || parseInt(amount) <= 0) {
        alert('Please enter a valid amount');
        return;
      }

      setLoading(true);
      const program = getProgram();
      if (!program) return;

      // Check SOL balance
      const solCost = parseFloat(amount) * TOKEN_PRICE;
      const balanceLamports = await connection.getBalance(publicKey);
      const requiredLamports = solCost * 1_000_000_000 + 5_000_000; // extra buffer for gas

      if (balanceLamports < requiredLamports) {
        alert(
          `Insufficient balance. Need ${(requiredLamports / 1_000_000_000).toFixed(3)} SOL to complete this transaction.`
        );
        setLoading(false);
        return;
      }

      const [icoAtaPDA, bump] = PublicKey.findProgramAddressSync(
        [Buffer.from('ico_mint'), tokenId.toBuffer()],
        programId
      );

      const [dataPDA] = PublicKey.findProgramAddressSync(
        [Buffer.from('ico_data')],
        programId
      );

      // Get admin address from ICO data
      let adminKey;
      try {
        const data = await program.account.icoData.fetch(dataPDA);
        adminKey = data.admin;
      } catch {
        const accounts = await program.account.icoData.all();
        adminKey = accounts[0]?.account?.admin;
      }

      if (!adminKey) {
        alert('Contract not initialized. Please initialize first.');
        setLoading(false);
        return;
      }

      const userAta = await getAssociatedTokenAddress(tokenId, publicKey);

      // Create user ATA if it doesn't exist
      try {
        await getAccount(connection, userAta);
      } catch (err) {
        const tx = new Transaction();
        tx.add(
          createAssociatedTokenAccountInstruction(
            publicKey,
            userAta,
            publicKey,
            tokenId
          )
        );
        await sendTransaction(tx, connection);
        // Wait for ATA creation to confirm
        await new Promise((resolve) => setTimeout(resolve, 2000));
      }

      await program.methods
        .buyToken(bump, new BN(amount))
        .accounts({
          icoAtaFromIcoProgram: icoAtaPDA,
          icoMint: tokenId,
          data: dataPDA,
          user: publicKey,
          admin: adminKey,
          userAta: userAta,
          systemProgram: SystemProgram.programId,
          tokenProgram: TOKEN_PROGRAM_ID,
        })
        .rpc();

      alert(`Successfully purchased ${amount} tokens!`);
      await fetchIcoData();
      await fetchUserTokenBalance();
      await fetchSolBalance();
      setAmount('');
    } catch (error) {
      console.error('Error buying token:', error);
      alert(`Error buying tokens: ${error.message}`);
    } finally {
      setLoading(false);
    }
  }, [
    amount,
    getProgram,
    publicKey,
    connection,
    tokenId,
    sendTransaction,
    fetchIcoData,
    fetchUserTokenBalance,
    fetchSolBalance,
  ]);

  return (
    <div className="min-h-screen bg-dark">
      <Navbar />
      <main>
        <HeroSection
          icoData={icoData}
          userTokenBalance={userTokenBalance}
          solBalance={solBalance}
          isAdmin={isAdmin}
          amount={amount}
          setAmount={setAmount}
          onBuy={buyToken}
          onCreate={createIcoAt}
          onDeposit={depositIcoToken}
          loading={loading}
          publicKey={publicKey}
        />
      </main>
    </div>
  );
}
