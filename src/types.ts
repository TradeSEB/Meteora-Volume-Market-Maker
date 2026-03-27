import type { PublicKey } from "@solana/web3.js";

export enum ProtocolType {
  DBC = "DBC",
  DAMM_V1 = "DAMM_V1",
  DAMM_V2 = "DAMM_V2",
  DLMM = "DLMM"
}

export type Side = "buy" | "sell";

export interface BotConfig {
  rpcUrl: string;
  dryRun: boolean;
  buyAmountSol: number;
  sellAmountSol: number;
  buyIntervalMs: number;
  sellIntervalMs: number;
  slippageBps: number;
  startupStaggerMs: number;
  maxConcurrentTrades: number;
  protocols: ProtocolType[];
  baseMint: PublicKey;
  quoteMint: PublicKey;
  walletsDir: string;
  walletCount: number;
  walletFilePrefix: string;
  feePayerSecretKey?: string;
  gatherDestination?: PublicKey;
  gatherReserveSol: number;
  createTokenOnStartup: boolean;
  newTokenDecimals: number;
  newTokenSymbol: string;
  newTokenName: string;
}

export interface TradeRequest {
  walletName: string;
  side: Side;
  amountSol: number;
  slippageBps: number;
  baseMint: PublicKey;
  quoteMint: PublicKey;
}

export interface TradeResult {
  ok: boolean;
  txSignature?: string;
  message: string;
}

export interface CreateTokenRequest {
  symbol: string;
  name: string;
  decimals: number;
}

export interface LiquidityTokenResult {
  mint: PublicKey;
  txSignature?: string;
}
