import type { MeteoraAdapter } from "./adapter.interface.js";
import { MeteoraDammV1Adapter } from "./damm-v1.adapter.js";
import { MeteoraDammV2Adapter } from "./damm-v2.adapter.js";
import { MeteoraDbcAdapter } from "./dbc.adapter.js";
import { MeteoraDlmmAdapter } from "./dlmm.adapter.js";
import { ProtocolType } from "../types.js";

export const buildAdapters = (protocols: ProtocolType[], dryRun: boolean): MeteoraAdapter[] => {
  return protocols.map((protocol) => {
    switch (protocol) {
      case ProtocolType.DBC:
        return new MeteoraDbcAdapter(dryRun);
      case ProtocolType.DAMM_V1:
        return new MeteoraDammV1Adapter(dryRun);
      case ProtocolType.DAMM_V2:
        return new MeteoraDammV2Adapter(dryRun);
      case ProtocolType.DLMM:
        return new MeteoraDlmmAdapter(dryRun);
      default:
        throw new Error(`Unsupported protocol: ${protocol satisfies never}`);
    }
  });
};
