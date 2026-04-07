# VERDICT — The Market Is Always On Trial

> A permissionless prediction market protocol for real financial events, built on Base L2.

![Network](https://img.shields.io/badge/Network-Base_L2-0052FF?style=flat-square&logo=ethereum)
![Token](https://img.shields.io/badge/Token-%24VERD-C8A84B?style=flat-square)
![Status](https://img.shields.io/badge/Status-Prototype-brightgreen?style=flat-square)
![License](https://img.shields.io/badge/License-MIT-white?style=flat-square)
![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen?style=flat-square)

---

## Overview

VERDICT is a prediction market where users bet on real financial events — earnings reports, Fed decisions, M&A activity — by burning the native **$VERD** token.

- **Win** → the protocol mints $VERD back with a Reputation Multiplier
- **Lose** → tokens are permanently burned
- **Your accuracy record lives on-chain forever**

Unlike Polymarket (generalist) or Short Arena (crypto memes), VERDICT is purpose-built for **TradFi events and macro intelligence**.

---

## How It Works

```
Browse Markets → Burn $VERD → Place YES or NO → Win = Mint / Lose = Burn
```

### The Burn & Mint Engine

| Action | Result |
|--------|--------|
| Place a verdict | $VERD burned immediately |
| Correct prediction | Protocol mints $VERD × Reputation Multiplier |
| Incorrect prediction | Permanent burn, no recovery |
| High accuracy streak | Reputation Score increases → higher multiplier |

### Reputation System

Every verdict is recorded on-chain. Top predictors earn the **Oracle** rank and can monetize their signals within the protocol. Intelligence beats capital.

---

## $VERD Tokenomics

| Parameter | Value |
|-----------|-------|
| Total Supply | 100,000,000 $VERD |
| Current Supply | 84,100,000 $VERD |
| Burned to Date | 15,900,000 $VERD |
| Burn Rate (7d avg) | ↓ 142,000 / day |
| Mint Rate (7d avg) | ↑ 89,000 / day |
| Net Daily Deflation | −53,000 $VERD |
| Protocol Fee | 1.0% per verdict |
| Fee Split | 50% creators / 50% treasury |

---

## Project Structure

```
verdict/
├── src/
│   ├── index.html              # Full frontend prototype
│   ├── components/             # UI components (Next.js migration)
│   │   ├── MarketCard.jsx
│   │   ├── Leaderboard.jsx
│   │   ├── VerdictModal.jsx
│   │   └── Navbar.jsx
│   ├── hooks/                  # Custom React hooks
│   │   ├── useMarkets.js
│   │   ├── useLeaderboard.js
│   │   └── useWallet.js
│   ├── lib/                    # Utilities & config
│   │   ├── constants.js
│   │   ├── formatters.js
│   │   └── wagmi.config.js
│   └── styles/
│       └── globals.css
├── contracts/                  # Solidity smart contracts
│   ├── VerdToken.sol
│   ├── MarketFactory.sol
│   ├── PredictionMarket.sol
│   ├── Treasury.sol
│   └── DisputeModule.sol
├── subgraph/                   # The Graph indexing
│   ├── schema.graphql
│   ├── subgraph.yaml
│   └── src/mappings.ts
├── docs/
│   ├── ARCHITECTURE.md
│   ├── TOKENOMICS.md
│   └── CONTRACTS.md
├── public/
├── package.json
├── .gitignore
├── LICENSE
└── README.md
```

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | HTML5 / CSS3 / Vanilla JS → Next.js 14 |
| Chain | Base L2 (EVM, Chain ID 8453) |
| Smart Contracts | Solidity 0.8.x |
| Oracle | Chainlink Price Feeds + Automation |
| Dispute Resolution | UMA Optimistic Oracle |
| Indexing | The Graph |
| Wallet | wagmi + RainbowKit |
| Collateral | USDC (Base native) |

---

## Architecture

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

---

## Getting Started

```bash
# Clone the repo
git clone https://github.com/yourusername/verdict
cd verdict

# Install dependencies
npm install

# Run locally
npm run dev
# → http://localhost:3000
```

---

## Roadmap

- [x] Frontend prototype (full UI)
- [x] Market cards with live countdowns
- [x] Verdict betting modal
- [x] Leaderboard & Oracle ranking
- [x] $VERD tokenomics design
- [x] Smart contract architecture
- [x] The Graph schema
- [ ] Chainlink oracle integration
- [ ] Wallet connect (wagmi + RainbowKit)
- [ ] Backend resolver service
- [ ] Testnet deployment (Base Sepolia)
- [ ] Mainnet deployment (Base L2)

---

## Differentiators

| | Polymarket | Short Arena | **VERDICT** |
|---|---|---|---|
| Asset focus | Everything | Crypto memes | **Stocks & Macro** |
| Token mechanics | USDC | USDC collateral | **Burn & Mint** |
| Reputation system | ✗ | ✗ | **On-chain forever** |
| Signal monetization | ✗ | ✗ | **Oracle marketplace** |
| Deflationary token | ✗ | ✗ | **Yes** |

---

## Contributing

1. Fork the repo
2. Create your branch (`git checkout -b feat/my-feature`)
3. Commit (`git commit -m 'feat: add my feature'`)
4. Push (`git push origin feat/my-feature`)
5. Open a Pull Request

---

## License

MIT © 2026 VERDICT Protocol

---

*The market is always on trial.*
