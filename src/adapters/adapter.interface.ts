import type { Keypair } from "@solana/web3.js";

import type { CreateTokenRequest, LiquidityTokenResult, ProtocolType, TradeRequest, TradeResult } from "../types.js";

export interface MeteoraAdapter {
  readonly protocol: ProtocolType;
  createLiquidityToken(owner: Keypair, request: CreateTokenRequest): Promise<LiquidityTokenResult>;
  executeTrade(trader: Keypair, request: TradeRequest): Promise<TradeResult>;
}
