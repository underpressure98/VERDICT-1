// VERDICT Protocol — VerdictModal component
// Burns $VERD and places a YES/NO verdict on-chain

import { useState } from "react";
import { useWallet } from "../hooks/useWallet";

/**
 * VerdictModal
 * @param {Object}   props
 * @param {string}   props.question   - Market question
 * @param {Function} props.onClose    - Close handler
 * @param {Function} props.onSubmit   - Submit handler (side, amount)
 */
export function VerdictModal({ question, onClose, onSubmit }) {
  const { isConnected, verdBalance } = useWallet();
  const [side, setSide]     = useState(null);
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit() {
    if (!side)             return alert("Select YES or NO.");
    if (!amount || isNaN(amount) || Number(amount) <= 0)
                           return alert("Enter a valid $VERD amount.");
    if (!isConnected)      return alert("Connect your wallet first.");

    setLoading(true);
    try {
      await onSubmit(side, Number(amount));
      onClose();
    } catch (err) {
      alert(`Transaction failed: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <span className="modal-title">Place a Verdict</span>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        <div className="modal-body">
          <div className="modal-q">{question}</div>

          <div className="modal-label">Your position</div>
          <div className="modal-choice">
            <button
              className={`mc-btn ${side === "yes" ? "yes-sel" : ""}`}
              onClick={() => setSide("yes")}
            >
              YES — Confirm
            </button>
            <button
              className={`mc-btn ${side === "no" ? "no-sel" : ""}`}
              onClick={() => setSide("no")}
            >
              NO — Deny
            </button>
          </div>

          <div className="modal-label">
            Amount to burn ($VERD) — Balance: {Number(verdBalance).toLocaleString()}
          </div>
          <input
            className="modal-input"
            type="number"
            placeholder="e.g. 500"
            min="1"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />

          <div className="modal-note">
            Tokens are <strong>burned immediately</strong> upon placing your verdict.
            If correct, the protocol mints back your stake × your <strong>Reputation Multiplier</strong>.
            Incorrect verdicts result in permanent burn. There is no undo.
          </div>

          <button
            className="modal-submit"
            onClick={handleSubmit}
            disabled={loading}
          >
            {loading ? "Confirming..." : "Burn $VERD & Place Verdict"}
          </button>
        </div>
      </div>
    </div>
  );
}
