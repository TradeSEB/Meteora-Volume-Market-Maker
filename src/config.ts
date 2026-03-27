import "dotenv/config";

import { PublicKey } from "@solana/web3.js";
import { z } from "zod";

import { BotConfig, ProtocolType } from "./types.js";

const envSchema = z.object({
  RPC_URL: z.string().min(1),
  DRY_RUN: z.string().default("true"),
  BUY_AMOUNT_SOL: z.string().default("0.02"),
  SELL_AMOUNT_SOL: z.string().default("0.02"),
  BUY_INTERVAL_MS: z.string().default("15000"),
  SELL_INTERVAL_MS: z.string().default("15000"),
  SLIPPAGE_BPS: z.string().default("100"),
  STARTUP_STAGGER_MS: z.string().default("1500"),
  MAX_CONCURRENT_TRADES: z.string().default("2"),
  PROTOCOLS: z.string().default("DLMM"),
  BASE_MINT: z.string().min(32),
  QUOTE_MINT: z.string().min(32),
  WALLETS_DIR: z.string().default("wallets"),
  WALLET_COUNT: z.string().default("1"),
  WALLET_FILE_PREFIX: z.string().default("wallet"),
  FEE_PAYER_SECRET_KEY: z.string().optional(),
  GATHER_DESTINATION: z.string().optional(),
  GATHER_RESERVE_SOL: z.string().default("0.01"),
  CREATE_TOKEN_ON_STARTUP: z.string().default("false"),
  NEW_TOKEN_DECIMALS: z.string().default("9"),
  NEW_TOKEN_SYMBOL: z.string().default("MYTOKEN"),
  NEW_TOKEN_NAME: z.string().default("My Token")
});

const parseBool = (value: string): boolean => value.toLowerCase() === "true";
const parseNumber = (value: string, field: string): number => {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) {
    throw new Error(`Invalid number for ${field}: ${value}`);
  }
  return parsed;
};

const parseProtocols = (raw: string): ProtocolType[] => {
  const values = raw
    .split(",")
    .map((v) => v.trim())
    .filter(Boolean);
  const parsed = values.map((v) => {
    if (!(v in ProtocolType)) {
      throw new Error(`Invalid protocol: ${v}. Allowed: ${Object.keys(ProtocolType).join(", ")}`);
    }
    return ProtocolType[v as keyof typeof ProtocolType];
  });
  if (parsed.length === 0) {
    throw new Error("At least one protocol must be configured in PROTOCOLS");
  }
  return parsed;
};

export const loadConfig = (): BotConfig => {
  const env = envSchema.parse(process.env);

  return {
    rpcUrl: env.RPC_URL,
    dryRun: parseBool(env.DRY_RUN),
    buyAmountSol: parseNumber(env.BUY_AMOUNT_SOL, "BUY_AMOUNT_SOL"),
    sellAmountSol: parseNumber(env.SELL_AMOUNT_SOL, "SELL_AMOUNT_SOL"),
    buyIntervalMs: parseNumber(env.BUY_INTERVAL_MS, "BUY_INTERVAL_MS"),
    sellIntervalMs: parseNumber(env.SELL_INTERVAL_MS, "SELL_INTERVAL_MS"),
    slippageBps: parseNumber(env.SLIPPAGE_BPS, "SLIPPAGE_BPS"),
    startupStaggerMs: parseNumber(env.STARTUP_STAGGER_MS, "STARTUP_STAGGER_MS"),
    maxConcurrentTrades: parseNumber(env.MAX_CONCURRENT_TRADES, "MAX_CONCURRENT_TRADES"),
    protocols: parseProtocols(env.PROTOCOLS),
    baseMint: new PublicKey(env.BASE_MINT),
    quoteMint: new PublicKey(env.QUOTE_MINT),
    walletsDir: env.WALLETS_DIR,
    walletCount: parseNumber(env.WALLET_COUNT, "WALLET_COUNT"),
    walletFilePrefix: env.WALLET_FILE_PREFIX,
    feePayerSecretKey: env.FEE_PAYER_SECRET_KEY,
    gatherDestination: env.GATHER_DESTINATION ? new PublicKey(env.GATHER_DESTINATION) : undefined,
    gatherReserveSol: parseNumber(env.GATHER_RESERVE_SOL, "GATHER_RESERVE_SOL"),
    createTokenOnStartup: parseBool(env.CREATE_TOKEN_ON_STARTUP),
    newTokenDecimals: parseNumber(env.NEW_TOKEN_DECIMALS, "NEW_TOKEN_DECIMALS"),
    newTokenSymbol: env.NEW_TOKEN_SYMBOL,
    newTokenName: env.NEW_TOKEN_NAME
  };
};
