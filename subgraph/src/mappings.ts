// VERDICT Protocol — The Graph event handlers

import { BigInt, Address } from "@graphprotocol/graph-ts";
import {
  MarketCreated,
} from "../generated/MarketFactory/MarketFactory";
import {
  VerdictPlaced,
  MarketResolved,
  RewardClaimed,
} from "../generated/templates/PredictionMarket/PredictionMarket";
import { PredictionMarket as PredictionMarketTemplate } from "../generated/templates";
import { Market, Verdict, User, ProtocolMetric } from "../generated/schema";

// ── Helpers ──────────────────────────────────────────────────────────────────

function getOrCreateUser(address: Address): User {
  let user = User.load(address.toHexString());
  if (!user) {
    user = new User(address.toHexString());
    user.totalVerdicts   = 0;
    user.correctVerdicts = 0;
    user.accuracyBps     = 0;
    user.totalBurned     = BigInt.fromI32(0);
    user.totalEarned     = BigInt.fromI32(0);
    user.reputationRank  = "ROOKIE";
    user.save();
  }
  return user as User;
}

function getOrCreateMetric(): ProtocolMetric {
  let metric = ProtocolMetric.load("global");
  if (!metric) {
    metric = new ProtocolMetric("global");
    metric.totalMarkets  = 0;
    metric.totalVerdicts = 0;
    metric.totalBurned   = BigInt.fromI32(0);
    metric.totalMinted   = BigInt.fromI32(0);
    metric.verdSupply    = BigInt.fromString("100000000000000000000000000");
    metric.lastUpdated   = BigInt.fromI32(0);
    metric.save();
  }
  return metric as ProtocolMetric;
}

function updateReputationRank(user: User): void {
  if (user.accuracyBps >= 7500 && user.totalVerdicts >= 20) {
    user.reputationRank = "ORACLE";
  } else if (user.accuracyBps >= 6000 && user.totalVerdicts >= 10) {
    user.reputationRank = "ANALYST";
  } else {
    user.reputationRank = "ROOKIE";
  }
}

// ── Handlers ─────────────────────────────────────────────────────────────────

export function handleMarketCreated(event: MarketCreated): void {
  let market = new Market(event.params.market.toHexString());
  market.question       = event.params.question;
  market.creator        = event.params.creator;
  market.oracle         = event.params.oracle;
  market.resolutionTime = event.params.resolutionTime;
  market.targetPrice    = BigInt.fromI32(0);
  market.status         = "OPEN";
  market.result         = null;
  market.totalYes       = BigInt.fromI32(0);
  market.totalNo        = BigInt.fromI32(0);
  market.totalPool      = BigInt.fromI32(0);
  market.createdAt      = event.block.timestamp;
  market.save();

  PredictionMarketTemplate.create(event.params.market);

  let metric = getOrCreateMetric();
  metric.totalMarkets += 1;
  metric.lastUpdated   = event.block.timestamp;
  metric.save();
}

export function handleVerdictPlaced(event: VerdictPlaced): void {
  let marketId = event.address.toHexString();
  let market   = Market.load(marketId)!;
  let user     = getOrCreateUser(event.params.user);

  let verdictId = event.transaction.hash.toHexString() + "-" + event.logIndex.toString();
  let verdict   = new Verdict(verdictId);
  verdict.market    = marketId;
  verdict.user      = user.id;
  verdict.side      = event.params.side == 0 ? "YES" : "NO";
  verdict.amount    = event.params.amount;
  verdict.timestamp = event.block.timestamp;
  verdict.claimed   = false;
  verdict.save();

  if (event.params.side == 0) {
    market.totalYes = market.totalYes.plus(event.params.amount);
  } else {
    market.totalNo = market.totalNo.plus(event.params.amount);
  }
  market.totalPool = market.totalYes.plus(market.totalNo);
  market.save();

  user.totalVerdicts += 1;
  user.totalBurned    = user.totalBurned.plus(event.params.amount);
  user.save();

  let metric = getOrCreateMetric();
  metric.totalVerdicts += 1;
  metric.totalBurned    = metric.totalBurned.plus(event.params.amount);
  metric.verdSupply     = metric.verdSupply.minus(event.params.amount);
  metric.lastUpdated    = event.block.timestamp;
  metric.save();
}

export function handleMarketResolved(event: MarketResolved): void {
  let market   = Market.load(event.address.toHexString())!;
  market.status     = "RESOLVED";
  market.result     = event.params.result == 0 ? "YES" : "NO";
  market.resolvedAt = event.block.timestamp;
  market.save();
}

export function handleRewardClaimed(event: RewardClaimed): void {
  let user = getOrCreateUser(event.params.user);

  user.correctVerdicts += 1;
  user.totalEarned      = user.totalEarned.plus(event.params.amount);

  if (user.totalVerdicts > 0) {
    user.accuracyBps = (user.correctVerdicts * 10_000) / user.totalVerdicts;
  }
  updateReputationRank(user);
  user.save();

  let metric = getOrCreateMetric();
  metric.totalMinted = metric.totalMinted.plus(event.params.amount);
  metric.verdSupply  = metric.verdSupply.plus(event.params.amount);
  metric.lastUpdated = event.block.timestamp;
  metric.save();
}
