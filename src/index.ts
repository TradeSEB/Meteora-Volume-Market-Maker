import path from "node:path";

import bs58 from "bs58";
import { Connection, Keypair } from "@solana/web3.js";

import { buildAdapters } from "./adapters/factory.js";
import { TradingBot } from "./bot/trading-bot.js";
import { loadConfig } from "./config.js";
import { logger } from "./utils/logger.js";
import { lamportsToSol } from "./utils/amount.js";
import { gatherFunds } from "./wallets/gather-funds.js";
import { WalletManager } from "./wallets/wallet-manager.js";

const run = async (): Promise<void> => {
  const config = loadConfig();
  const connection = new Connection(config.rpcUrl, "confirmed");
  const walletsDir = path.resolve(process.cwd(), config.walletsDir);
  const walletManager = new WalletManager(walletsDir, config.walletFilePrefix);
  const adapters = buildAdapters(config.protocols, config.dryRun);

  let wallets = await walletManager.loadWallets(config.walletCount);
  if (wallets.length < config.walletCount) {
    const missing = config.walletCount - wallets.length;
    logger.warn(`Found only ${wallets.length} wallets. Generating ${missing} wallet(s).`);
    await walletManager.generateWallets(missing);
    wallets = await walletManager.loadWallets(config.walletCount);
  }

  if (wallets.length === 0) {
    throw new Error("No wallets available. Run wallet:generate first.");
  }

  if (config.createTokenOnStartup) {
    const owner = wallets[0].keypair;
    const adapter = adapters[0];
    const result = await adapter.createLiquidityToken(owner, {
      symbol: config.newTokenSymbol,
      name: config.newTokenName,
      decimals: config.newTokenDecimals
    });
    logger.info(
      `Token created via ${adapter.protocol}: mint=${result.mint.toBase58()} tx=${result.txSignature ?? "n/a"}`
    );
  }

  const bot = new TradingBot(config, wallets, adapters);
  logger.info(`Starting bot in ${bot.describeMode()} mode`);
  await bot.start();
};

const generateWalletsCmd = async (): Promise<void> => {
  const config = loadConfig();
  const walletsDir = path.resolve(process.cwd(), config.walletsDir);
  const walletManager = new WalletManager(walletsDir, config.walletFilePrefix);
  const generated = await walletManager.generateWallets(config.walletCount);

  logger.info(`Generated ${generated.length} wallet(s) under ${walletsDir}`);
  for (const wallet of generated) {
    logger.info(`- ${wallet.name}: ${wallet.keypair.publicKey.toBase58()}`);
  }
};

const gatherFundsCmd = async (): Promise<void> => {
  const config = loadConfig();
  const connection = new Connection(config.rpcUrl, "confirmed");
  const walletsDir = path.resolve(process.cwd(), config.walletsDir);
  const walletManager = new WalletManager(walletsDir, config.walletFilePrefix);
  const wallets = await walletManager.loadWallets(config.walletCount);

  const destination =
    config.gatherDestination ??
    (config.feePayerSecretKey
      ? Keypair.fromSecretKey(bs58.decode(config.feePayerSecretKey)).publicKey
      : undefined);

  if (!destination) {
    throw new Error("Set GATHER_DESTINATION or FEE_PAYER_SECRET_KEY in .env for funds:gather.");
  }

  const results = await gatherFunds(connection, wallets, destination, config.gatherReserveSol, config.dryRun);
  for (const result of results) {
    logger.info(
      `${result.walletName} transferred ${lamportsToSol(result.transferredLamports)} SOL to ${destination.toBase58()} tx=${result.txSignature ?? "n/a"}`
    );
  }
};

const main = async (): Promise<void> => {
  const cmd = process.argv[2] ?? "run";
  switch (cmd) {
    case "run":
      await run();
      break;
    case "wallet:generate":
      await generateWalletsCmd();
      break;
    case "funds:gather":
      await gatherFundsCmd();
      break;
    default:
      throw new Error(`Unknown command: ${cmd}`);
  }
};

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  logger.error(message);
  process.exit(1);
});
