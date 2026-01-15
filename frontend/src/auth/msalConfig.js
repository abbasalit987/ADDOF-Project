import { PublicClientApplication } from "@azure/msal-browser";
import { API_BASE_URL } from "../config/env";


export async function createMsalInstance() {
  const res = await fetch(`${API_BASE_URL}/api/config/auth`); // TODO - CHANGE LOCALHOST

  const text = await res.text();
  const cfg = JSON.parse(text);

  return new PublicClientApplication({
    auth: {
      clientId: cfg.clientId,
      authority: `https://login.microsoftonline.com/${cfg.tenantId}`,
      // redirectUri:"http://localhost:5173"
    }
  });
}
