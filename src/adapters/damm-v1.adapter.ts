import { Keypair } from "@solana/web3.js";

import { BaseMeteoraAdapter } from "./base.adapter.js";
import type { CreateTokenRequest, LiquidityTokenResult, TradeRequest, TradeResult } from "../types.js";
import { ProtocolType } from "../types.js";

export class MeteoraDammV1Adapter extends BaseMeteoraAdapter {
  public constructor(dryRun: boolean) {
    super(ProtocolType.DAMM_V1, dryRun);
  }

  protected async createLiquidityTokenLive(owner: Keypair, _request: CreateTokenRequest): Promise<LiquidityTokenResult> {
    throw new Error(`DAMM v1 createLiquidityToken not implemented for ${owner.publicKey.toBase58()}. Integrate Meteora DAMM v1 SDK/API here.`);
  }

  protected async executeTradeLive(trader: Keypair, request: TradeRequest): Promise<TradeResult> {
    throw new Error(`DAMM v1 ${request.side} not implemented for ${trader.publicKey.toBase58()}. Integrate Meteora DAMM v1 swap flow here.`);
  }
}