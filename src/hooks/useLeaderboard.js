// VERDICT Protocol — useLeaderboard hook
import { useState, useEffect } from "react";

const SUBGRAPH_URL =
  "https://api.studio.thegraph.com/query/YOUR_ID/verdict/v0.0.1";

const LEADERBOARD_QUERY = `
  query GetLeaderboard($first: Int!) {
    users(
      first: $first
      orderBy: accuracyBps
      orderDirection: desc
      where: { totalVerdicts_gte: 5 }
    ) {
      id
      totalVerdicts
      correctVerdicts
      accuracyBps
      totalEarned
      reputationRank
    }
  }
`;

export function useLeaderboard({ limit = 20 } = {}) {
  const [judges, setJudges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);

  useEffect(() => {
    async function fetchLeaderboard() {
      try {
        setLoading(true);
        const res = await fetch(SUBGRAPH_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            query: LEADERBOARD_QUERY,
            variables: { first: limit },
          }),
        });
        const json = await res.json();
        setJudges(json.data?.users ?? []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    fetchLeaderboard();
  }, [limit]);

  return { judges, loading, error };
}
