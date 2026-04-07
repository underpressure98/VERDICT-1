// VERDICT Protocol — Formatting utilities

export function formatVerd(amount) {
  return `${Number(amount).toLocaleString()} $VERD`;
}

export function shortAddress(address) {
  if (!address) return "";
  return `${address.slice(0, 6)}…${address.slice(-4)}`;
}

export function formatCountdown(targetMs) {
  const diff = Math.max(0, targetMs - Date.now());
  const d = Math.floor(diff / 86_400_000);
  const h = Math.floor((diff % 86_400_000) / 3_600_000);
  const m = Math.floor((diff % 3_600_000) / 60_000);
  const s = Math.floor((diff % 60_000) / 1_000);
  return `${String(d).padStart(2,"0")}d ${String(h).padStart(2,"0")}h ${String(m).padStart(2,"0")}m ${String(s).padStart(2,"0")}s`;
}

export function formatOdds(yes, total) {
  if (total === 0) return { yesPct: "50%", noPct: "50%" };
  const yesPct = ((yes / total) * 100).toFixed(1);
  const noPct  = (100 - parseFloat(yesPct)).toFixed(1);
  return { yesPct: `${yesPct}%`, noPct: `${noPct}%` };
}
