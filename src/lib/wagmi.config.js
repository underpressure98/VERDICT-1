// VERDICT Protocol — wagmi + RainbowKit config
import { getDefaultConfig } from "@rainbow-me/rainbowkit";
import { base } from "wagmi/chains";

export const wagmiConfig = getDefaultConfig({
  appName: "VERDICT Protocol",
  projectId: "YOUR_WALLETCONNECT_PROJECT_ID",
  chains: [base],
  ssr: true,
});
