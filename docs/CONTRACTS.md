# VERDICT — Smart Contracts

## Deployments

> Contracts pending deployment on Base Sepolia (testnet) and Base Mainnet.

| Contract         | Address                                    | Network     |
|------------------|--------------------------------------------|-------------|
| VerdToken        | `0x0000000000000000000000000000000000000000` | Base L2     |
| MarketFactory    | `0x0000000000000000000000000000000000000000` | Base L2     |
| Treasury         | `0x0000000000000000000000000000000000000000` | Base L2     |
| DisputeModule    | `0x0000000000000000000000000000000000000000` | Base L2     |

## Contract Descriptions

### VerdToken.sol
ERC-20 token with controlled burn and mint.
- Only whitelisted `minters` (PredictionMarket contracts) can call `burnFrom` and `mintReward`
- Hard cap at 100M tokens
- Tracks `totalBurned` for transparency

### MarketFactory.sol
Factory that deploys one `PredictionMarket` per event.
- Caller burns `creationFee` (100 $VERD) to create a market
- Emits `MarketCreated` — indexed by The Graph
- Tracks all markets and markets per creator

### PredictionMarket.sol
Core YES/NO market logic.
- `placeVerdict(side, amount)` — burns $VERD, records stake
- `resolveWithOracle()` — auto-resolves via Chainlink (price markets)
- `resolveManual(result)` — called by DisputeModule (subjective markets)
- `claimReward(multiplierBps)` — mints $VERD to winner × reputation multiplier

### Treasury.sol
Holds 50% of protocol fees. Owner-controlled withdrawal.

### DisputeModule.sol
Optimistic dispute resolution for subjective markets.
- 48h challenge window
- Disputers burn 500 $VERD bond
- Council (owner) resolves disputes

## Audit Status

- [ ] Internal review
- [ ] External audit (planned)
- [ ] Bug bounty program (planned)
