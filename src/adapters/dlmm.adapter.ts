import { Keypair } from "@solana/web3.js";

import { BaseMeteoraAdapter } from "./base.adapter.js";
import type { CreateTokenRequest, LiquidityTokenResult, TradeRequest, TradeResult } from "../types.js";
import { ProtocolType } from "../types.js";

export class MeteoraDlmmAdapter extends BaseMeteoraAdapter {
  public constructor(dryRun: boolean) {
    super(ProtocolType.DLMM, dryRun);
  }

  protected async createLiquidityTokenLive(owner: Keypair, _request: CreateTokenRequest): Promise<LiquidityTokenResult> {
    throw new Error(`DLMM createLiquidityToken not implemented for ${owner.publicKey.toBase58()}. Integrate Meteora DLMM SDK/API here.`);
  }

  protected async executeTradeLive(trader: Keypair, request: TradeRequest): Promise<TradeResult> {
    throw new Error(`DLMM ${request.side} not implemented for ${trader.publicKey.toBase58()}. Integrate Meteora DLMM swap flow here.`);
  }
}