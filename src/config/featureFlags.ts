export interface FeatureFlags {
  /** Phase 2/3 gate: MUST remain false until compliance, KYC, and external wallet custody review complete. */
  readonly ENABLE_TAIUS_COIN_BRIDGE: boolean;
  readonly ENABLE_LIVE_D1_WRITES: boolean;
  readonly ENABLE_SCAM_PII_STRICT_BLOCK: boolean;
}

export const FEATURE_FLAGS: FeatureFlags = {
  ENABLE_TAIUS_COIN_BRIDGE: false,
  ENABLE_LIVE_D1_WRITES: true,
  ENABLE_SCAM_PII_STRICT_BLOCK: true,
} as const;
