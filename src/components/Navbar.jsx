// VERDICT Protocol — Navbar component

import { useWallet } from "../hooks/useWallet";
import { shortAddress } from "../lib/formatters";

export function Navbar({ verdPrice = "$0.0842", verdChange = "+11.3%" }) {
  const { address, isConnected, connect, connectors, disconnect } = useWallet();

  return (
    <nav className="nav">
      <a className="nav-link active" href="#markets">Markets</a>
      <a className="nav-link" href="#leaderboard">Leaderboard</a>
      <a className="nav-link" href="#how">How It Works</a>
      <a className="nav-link" href="#token">$VERD Token</a>

      <div className="nav-gap" />

      <div className="nav-verd">
        $VERD &nbsp;
        <span style={{ color: "var(--teal2)" }}>
          ▲ {verdPrice}
        </span>
      </div>

      {isConnected ? (
        <button className="nav-btn" onClick={disconnect}>
          {shortAddress(address)}
        </button>
      ) : (
        <button
          className="nav-btn"
          onClick={() => connect({ connector: connectors[0] })}
        >
          Connect Wallet
        </button>
      )}
    </nav>
  );
}
