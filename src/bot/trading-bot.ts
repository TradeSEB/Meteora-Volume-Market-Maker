import type { Keypair } from "@solana/web3.js";

import type { MeteoraAdapter } from "../adapters/adapter.interface.js";
import type { BotConfig, Side } from "../types.js";
import { sleep } from "../utils/sleep.js";
import { logger } from "../utils/logger.js";
import type { ManagedWallet } from "../wallets/wallet-manager.js";

class ConcurrencyGate {
  private active = 0;

  public constructor(private readonly maxConcurrent: number) {}

  public async run<T>(task: () => Promise<T>): Promise<T> {
    while (this.active >= this.maxConcurrent) {
      await sleep(40);
    }

    this.active += 1;
    try {
      return await task();
    } finally {
      this.active -= 1;
    }
  }
}

export class TradingBot {
  private readonly gate: ConcurrencyGate;
  private readonly mode: "volume" | "market-maker";

  public constructor(
    private readonly config: BotConfig,
    private readonly wallets: ManagedWallet[],
    private readonly adapters: MeteoraAdapter[]
  ) {
    this.gate = new ConcurrencyGate(config.maxConcurrentTrades);
    this.mode = config.buyIntervalMs === config.sellIntervalMs ? "volume" : "market-maker";
  }

  public describeMode(): string {
    return this.mode;
  }

  public async start(): Promise<void> {
    logger.info(`Trading mode: ${this.mode}`);
    logger.info(`Wallets: ${this.wallets.length}, Protocols: ${this.adapters.map((a) => a.protocol).join(", ")}`);

    for (let i = 0; i < this.wallets.length; i += 1) {
      const wallet = this.wallets[i];
      this.launchWalletLoops(wallet, i);
      await sleep(this.config.startupStaggerMs);
    }

    await new Promise(() => {
      // Keep process alive while loops execute.
    });
  }

  private launchWalletLoops(wallet: ManagedWallet, walletIndex: number): void {
    const protocol = this.adapters[walletIndex % this.adapters.length];
    const trader = wallet.keypair;

    const runSide = async (side: Side): Promise<void> => {
      const amountSol = side === "buy" ? this.config.buyAmountSol : this.config.sellAmountSol;
      const result = await this.gate.run(() =>
        protocol.executeTrade(trader, {
          walletName: wallet.name,
          side,
          amountSol,
          slippageBps: this.config.slippageBps,
          baseMint: this.config.baseMint,
          quoteMint: this.config.quoteMint
        })
      );
      const tx = result.txSignature ?? "n/a";
      const msg = result.ok ? "ok" : "failed";
      logger.info(`${wallet.name} | ${protocol.protocol} | ${side} | ${msg} | tx=${tx} | ${result.message}`);
    };

    this.scheduleLoop(trader, runSide, "buy");
    this.scheduleLoop(trader, runSide, "sell");
  }

  private scheduleLoop(_trader: Keypair, runSide: (side: Side) => Promise<void>, side: Side): void {
    const interval = side === "buy" ? this.config.buyIntervalMs : this.config.sellIntervalMs;

    const tick = async (): Promise<void> => {
      try {
        await runSide(side);
      } catch (error) {
        const reason = error instanceof Error ? error.message : String(error);
        logger.error(`${side} loop error: ${reason}`);
      } finally {
        setTimeout(() => {
          void tick();
        }, interval);
      }
    };

    setTimeout(() => {
      void tick();
    }, interval);
  }
}
