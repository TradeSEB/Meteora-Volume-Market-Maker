import { Keypair } from "@solana/web3.js";

import type { MeteoraAdapter } from "./adapter.interface.js";
import type { CreateTokenRequest, LiquidityTokenResult, ProtocolType, TradeRequest, TradeResult } from "../types.js";

export abstract class BaseMeteoraAdapter implements MeteoraAdapter {
  public constructor(
    public readonly protocol: ProtocolType,
    private readonly dryRun: boolean
  ) {}

  public async createLiquidityToken(owner: Keypair, request: CreateTokenRequest): Promise<LiquidityTokenResult> {
    if (this.dryRun) {
      return {
        mint: Keypair.generate().publicKey,
        txSignature: this.mockSignature(`create-token-${request.symbol}-${owner.publicKey.toBase58()}`)
      };
    }
    return this.createLiquidityTokenLive(owner, request);
  }

  public async executeTrade(trader: Keypair, request: TradeRequest): Promise<TradeResult> {
    if (this.dryRun) {
      return {
        ok: true,
        txSignature: this.mockSignature(`${request.side}-${trader.publicKey.toBase58()}`),
        message: `[dry-run] ${this.protocol} ${request.side} ${request.amountSol} SOL`
      };
    }
    return this.executeTradeLive(trader, request);
  }

  protected abstract createLiquidityTokenLive(owner: Keypair, request: CreateTokenRequest): Promise<LiquidityTokenResult>;
  protected abstract executeTradeLive(trader: Keypair, request: TradeRequest): Promise<TradeResult>;

  private mockSignature(seed: string): string {
    const entropy = Buffer.from(seed).toString("hex").slice(0, 40);
    return `DRYRUN_${entropy}`.slice(0, 64);
  }
}
