# VERDICT — $VERD Tokenomics

## Token Summary

| Parameter         | Value                    |
|-------------------|--------------------------|
| Name              | VERDICT                  |
| Symbol            | $VERD                    |
| Network           | Base L2 (Chain ID 8453)  |
| Total Supply      | 100,000,000 $VERD        |
| Standard          | ERC-20                   |
| Decimals          | 18                       |

## The Burn & Mint Engine

$VERD is not a passive governance token. It is the **instrument** of the protocol.

- Every prediction **burns** $VERD permanently
- Every correct prediction **mints** $VERD back × Reputation Multiplier
- Net effect: losers subsidize winners, with a natural deflationary pressure

```
Net daily change = Mint rate − Burn rate
Current: +89,000/day minted − 142,000/day burned = −53,000/day (deflating)
```

## Reputation Multiplier

The multiplier makes accuracy more valuable than raw capital.

| Rank    | Accuracy Threshold | Min Verdicts | Max Multiplier |
|---------|-------------------|--------------|----------------|
| ORACLE  | ≥ 75%             | 20           | 2.0×           |
| ANALYST | ≥ 60%             | 10           | 1.5×           |
| ROOKIE  | Any               | Any          | 1.0×           |

A ROOKIE betting 1,000 $VERD wins 1,000 $VERD (net).  
An ORACLE betting 1,000 $VERD wins up to 2,000 $VERD (net).

## Supply Projection (deflationary scenario)

| Month | Supply      | Burned     |
|-------|-------------|------------|
| 0     | 100,000,000 | —          |
| 3     | 95,130,000  | 4,870,000  |
| 6     | 90,260,000  | 9,740,000  |
| 12    | 80,520,000  | 19,480,000 |

*Assumes current net deflation of ~53,000 $VERD/day.*

## Distribution

| Allocation      | Amount      | Vesting                    |
|-----------------|-------------|----------------------------|
| Protocol Reserve| 40,000,000  | 4-year linear              |
| Community/Earn  | 30,000,000  | Distributed via rewards    |
| Team            | 15,000,000  | 1-year cliff + 3-year vest |
| Investors       | 10,000,000  | 6-month cliff + 2-year vest|
| Liquidity       | 5,000,000   | Unlocked at launch         |
