// VERDICT Protocol — MarketCard component

import { formatVerd, formatCountdown } from "../lib/formatters";

/**
 * MarketCard
 * Displays a single prediction market with YES/NO odds and pool size.
 *
 * @param {Object} props
 * @param {string} props.question       - Market question
 * @param {string} props.ticker         - Asset ticker (e.g. "AAPL")
 * @param {number} props.yesPct         - YES probability 0–100
 * @param {number} props.poolVerd       - Total $VERD in pool
 * @param {number} props.resolutionTime - Unix timestamp (ms)
 * @param {boolean} props.hot           - Show HOT badge
 * @param {Function} props.onBet        - Callback when user clicks to bet
 */
export function MarketCard({
  question,
  ticker,
  yesPct,
  poolVerd,
  resolutionTime,
  hot = false,
  onBet,
}) {
  const noPct    = 100 - yesPct;
  const isDown   = yesPct < 50;
  const fillColor = isDown ? "var(--crimson)" : "var(--teal2)";

  return (
    <div className="mcard" onClick={onBet}>
      <div className="mcard-top">
        <span className="mcard-ticker">{ticker}</span>
        {hot && <span className="mc-hot">HOT</span>}
      </div>

      <div className="mcard-q">{question}</div>

      <div className="mc-bar">
        <div
          className="mc-fill"
          style={{ width: `${yesPct}%`, background: fillColor }}
        />
      </div>

      <div className="mc-odds">
        <span style={{ color: "var(--teal2)" }}>YES {yesPct}%</span>
        <span style={{ color: "var(--crimson2)" }}>NO {noPct}%</span>
      </div>

      <div className="mcard-foot">
        <span className="mc-pool">{formatVerd(poolVerd)}</span>
        <span>closes in {formatCountdown(resolutionTime)}</span>
      </div>
    </div>
  );
}
