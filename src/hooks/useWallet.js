// VERDICT Protocol — useWallet hook
import { useAccount, useConnect, useDisconnect, useBalance } from "wagmi";
import { CONTRACTS } from "../lib/constants";

export function useWallet() {
  const { address, isConnected } = useAccount();
  const { connect, connectors }  = useConnect();
  const { disconnect }           = useDisconnect();

  const { data: ethBalance }  = useBalance({ address });
  const { data: verdBalance } = useBalance({
    address,
    token: CONTRACTS.VERD_TOKEN,
  });

  return {
    address,
    isConnected,
    connect,
    connectors,
    disconnect,
    ethBalance:  ethBalance?.formatted  ?? "0",
    verdBalance: verdBalance?.formatted ?? "0",
  };
}
