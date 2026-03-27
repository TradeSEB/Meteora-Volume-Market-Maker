import { LAMPORTS_PER_SOL } from "@solana/web3.js";

export const solToLamports = (amountSol: number): number => Math.floor(amountSol * LAMPORTS_PER_SOL);
export const lamportsToSol = (lamports: number): number => lamports / LAMPORTS_PER_SOL;
