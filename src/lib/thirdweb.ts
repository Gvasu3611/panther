import { createThirdwebClient } from "thirdweb";

// Use the environment variable for the Client ID
// In AI Studio, this should be set in the Secrets panel as VITE_THIRDWEB_CLIENT_ID
const clientId = import.meta.env.VITE_THIRDWEB_CLIENT_ID;

if (!clientId) {
  console.warn("VITE_THIRDWEB_CLIENT_ID is not set. Please set it in the AI Studio Secrets panel to enable Web3 features.");
}

export const client = createThirdwebClient({
  clientId: clientId || "00000000000000000000000000000000", // 32-char placeholder to prevent SDK errors
});
