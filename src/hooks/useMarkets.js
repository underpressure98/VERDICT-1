// VERDICT Protocol — useMarkets hook
// Fetches active prediction markets from The Graph subgraph

import { useState, useEffect } from "react";

const SUBGRAPH_URL =
  "https://api.studio.thegraph.com/query/YOUR_ID/verdict/v0.0.1";

const MARKETS_QUERY = `
  query GetMarkets($first: Int!, $skip: Int!) {
    markets(
      first: $first
      skip: $skip
      orderBy: totalPool
      orderDirection: desc
    ) {
      id
      question
      creator
      resolutionTime
      status
      totalYes
      totalNo
      result
      oracle
    }
  }
`;

export function useMarkets({ page = 0, pageSize = 12 } = {}) {
  const [markets, setMarkets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);

  useEffect(() => {
    async function fetchMarkets() {
      try {
        setLoading(true);
        const res = await fetch(SUBGRAPH_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            query: MARKETS_QUERY,
            variables: { first: pageSize, skip: page * pageSize },
          }),
        });
        const json = await res.json();
        setMarkets(json.data?.markets ?? []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    fetchMarkets();
  }, [page, pageSize]);

  return { markets, loading, error };
}
