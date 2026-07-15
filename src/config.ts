export interface AppConfig {
  apiBaseUrl: string;
  authUrl: string;
  authClientId: string;
  organisationId: string;
}

let cachedConfig: AppConfig | null = null;

/*
  Mirrors the Assist admin SPA's config pattern: the auth authority and
  client id are fetched at runtime from the Assist API's Config endpoint,
  falling back to the local .env values if the fetch fails.
*/
export async function loadConfig(): Promise<AppConfig> {
  const apiBaseUrl = import.meta.env.VITE_API_BASE_URL;
  const organisationId = import.meta.env.VITE_ORGANISATION_ID;
  try {
    const response = await fetch(`${apiBaseUrl}/Config/Admin`);
    if (!response.ok) {
      throw new Error(`Config fetch failed: ${response.status}`);
    }
    const data = await response.json();
    cachedConfig = {
      apiBaseUrl,
      organisationId,
      authUrl: data.authUrl,
      authClientId: data.authClientId,
    };
  } catch {
    cachedConfig = {
      apiBaseUrl,
      organisationId,
      authUrl: import.meta.env.VITE_AUTH_URL,
      authClientId: import.meta.env.VITE_AUTH_CLIENT_ID,
    };
  }

  return cachedConfig;
}

export function getConfig(): AppConfig {
  if (!cachedConfig) {
    throw new Error("Config not loaded. Call loadConfig() first.");
  }
  return cachedConfig;
}

// True when a usable client id is available; until then the app renders
// without enforcing login so it can be previewed.
export function isAuthConfigured(): boolean {
  const { authClientId } = getConfig();
  return Boolean(authClientId) && !authClientId.startsWith("REPLACE_WITH");
}
