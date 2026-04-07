// VERDICT Protocol — Leaderboard component

import { shortAddress } from "../lib/formatters";

/**
 * Leaderboard
 * Displays ranked list of top Oracle judges by accuracy.
 *
 * @param {Array} judges - Array of user objects from The Graph
 */
export function Leaderboard({ judges = [] }) {
  return (
    <div className="lb-wrap">
      <div className="lb-head">
        <span>#</span>
        <span>Judge</span>
        <span>Accuracy</span>
        <span>$VERD Earned</span>
        <span>Rank</span>
      </div>

      {judges.map((judge, i) => {
        const rank       = i + 1;
        const rankClass  = rank === 1 ? "rank-1" : rank <= 3 ? "rank-2" : "";
        const accuracyPct = (judge.accuracyBps / 100).toFixed(1) + "%";
        const earned     = Number(judge.totalEarned).toLocaleString();

        return (
          <div key={judge.id} className="lb-row">
            <div className={`lb-rank ${rankClass}`}>{rank}</div>
            <div>
              <div className="lb-name">{judge.id}</div>
              <div className="lb-addr">{shortAddress(judge.id)}</div>
            </div>
            <div className="lb-acc">{accuracyPct}</div>
            <div className="lb-earn">+{earned} $VERD</div>
            <div className={`badge ${judge.reputationRank === "ORACLE" ? "b-oracle" : "b-analyst"}`}>
              {judge.reputationRank ?? "ROOKIE"}
            </div>
          </div>
        );
      })}
    </div>
  );
}
