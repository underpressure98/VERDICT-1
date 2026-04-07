// VERDICT Protocol — Constants & Config

export const CHAIN = {
  id: 8453,
  name: "Base",
  network: "base",
  rpcUrl: "https://mainnet.base.org",
  blockExplorer: "https://basescan.org",
};

export const CONTRACTS = {
  VERD_TOKEN:     "0x0000000000000000000000000000000000000000", // TODO: deploy
  MARKET_FACTORY: "0x0000000000000000000000000000000000000000",
  TREASURY:       "0x0000000000000000000000000000000000000000",
  DISPUTE_MODULE: "0x0000000000000000000000000000000000000000",
};

export const TOKENOMICS = {
  MAX_SUPPLY:          100_000_000,
  CURRENT_SUPPLY:       84_100_000,
  PROTOCOL_FEE_BPS:            100, // 1%
  CREATOR_SHARE:                50, // 50% of fee
  TREASURY_SHARE:               50, // 50% of fee
  MAX_REPUTATION_MULT:       20000, // 2x in basis points
};

export const CHAINLINK_FEEDS = {
  BTC_USD: "0x6CE185860a4963106506C203335A2910413708e9",
  ETH_USD: "0x71041dddad3595F9CEd3DcCFBe3D1F4b0a16Bb70",
};
