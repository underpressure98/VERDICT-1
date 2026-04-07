# VERDICT — Architecture

## System Overview

```
┌─────────────────────────────────────────────┐
│           Frontend  (Next.js 14)            │
│         wagmi · RainbowKit · The Graph      │
└────────────────────┬────────────────────────┘
                     │
┌────────────────────▼────────────────────────┐
│              Backend (Node.js)              │
│       REST API · Indexer · Resolver         │
└────────────────────┬────────────────────────┘
                     │
┌────────────────────▼────────────────────────┐
│           Smart Contracts (Base L2)         │
│  MarketFactory · PredictionMarket · $VERD   │
│       Treasury · DisputeModule              │
└────────────────────┬────────────────────────┘
                     │
┌────────────────────▼────────────────────────┐
│                  Oracles                    │
│   Chainlink Price Feeds · UMA · Automation  │
└────────────────────┬────────────────────────┘
                     │
┌────────────────────▼────────────────────────┐
│              Data Sources                   │
│     Polygon.io · Alpha Vantage · EDGAR      │
└─────────────────────────────────────────────┘
```

## Smart Contract Flow

### Price-based Market (e.g. "Will AAPL close above $215?")

```
User → placeVerdict(YES, 500 VERD)
     → VerdToken.burnFrom(user, 500)         [tokens destroyed]
     → PredictionMarket.yesStake[user] += 500

At resolution time:
     → resolveWithOracle()
     → Chainlink feed returns price
     → result = YES if price >= targetPrice

Winner claims:
     → claimReward(reputationMultiplierBps)
     → baseReward = stake × totalPool / totalWinningSide
     → fee = baseReward × 1%
     → netReward × reputationMultiplier
     → VerdToken.mintReward(winner, finalReward)
```

### Subjective Market (e.g. "Will the Fed cut rates?")

```
User → placeVerdict(NO, 200 VERD)

At resolution time:
     → Proposer calls DisputeModule.proposeResult(market, 1)
     → 48h challenge window opens
     → If undisputed → finalize() → market.resolveManual(NO)
     → If disputed   → council resolveDispute() → market.resolveManual()
```

## Reputation Multiplier

| Accuracy | Min Verdicts | Rank    | Multiplier |
|----------|-------------|---------|------------|
| ≥ 75%    | 20          | ORACLE  | up to 2.0x |
| ≥ 60%    | 10          | ANALYST | up to 1.5x |
| < 60%    | any         | ROOKIE  | 1.0x       |

Multiplier is computed off-chain by the backend and signed. The contract caps it at 2x.

## Fee Distribution

```
Total bet pool × 1% = protocol fee
    → 50% to market creator  (incentivizes market creation)
    → 50% to Treasury        (protocol sustainability)
```
