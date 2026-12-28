import { readEnvValue } from "@/lib/auth/sessionToken";
import type { CloudflareWorkerEnv } from "@/lib/db/cfEnv";
import type { SharePointRawListItem } from "@/lib/integrations/sharepointMapper";

export interface SharePointConfigStatus {
  authConfigured: boolean;
  siteConfigured: boolean;
  metadataListConfigured: boolean;
  templatesListConfigured: boolean;
  claimsListConfigured: boolean;
  readyForFullSync: boolean;
}

export function getSharePointConfigStatus(env: CloudflareWorkerEnv): SharePointConfigStatus {
  const tenantId = readEnvValue(env, "M365_TENANT_ID");
  const clientId = readEnvValue(env, "M365_GRAPH_CLIENT_ID");
  const clientSecret = readEnvValue(env, "M365_GRAPH_CLIENT_SECRET");
  const siteId = readEnvValue(env, "M365_SHAREPOINT_SITE_ID");
  const metaListId = readEnvValue(env, "M365_SP_LIST_METADATA_ID");
  const tplListId = readEnvValue(env, "M365_SP_LIST_TEMPLATES_ID");
  const clmListId = readEnvValue(env, "M365_SP_LIST_CLAIMS_ID");

  const authConfigured = Boolean(tenantId && clientId && clientSecret);
  const siteConfigured = Boolean(siteId);
  const metadataListConfigured = Boolean(metaListId);
  const templatesListConfigured = Boolean(tplListId);
  const claimsListConfigured = Boolean(clmListId);

  return {
    authConfigured,
    siteConfigured,
    metadataListConfigured,
    templatesListConfigured,
    claimsListConfigured,
    readyForFullSync:
      authConfigured &&
      siteConfigured &&
      metadataListConfigured &&
      templatesListConfigured &&
      claimsListConfigured,
  };
}

interface CachedToken {
  accessToken: string;
  expiresAtMs: number;
  cacheKey: string;
}

const gTokenCache = globalThis as unknown as { __wonderlandGraphToken?: CachedToken };

export async function getGraphAccessToken(env: CloudflareWorkerEnv): Promise<string> {
  const tenantId = readEnvValue(env, "M365_TENANT_ID");
  const clientId = readEnvValue(env, "M365_GRAPH_CLIENT_ID");
  const clientSecret = readEnvValue(env, "M365_GRAPH_CLIENT_SECRET");
  if (!tenantId || !clientId || !clientSecret) {
    throw new Error("m365_graph_credentials_missing");
  }

  const cacheKey = `${tenantId}:${clientId}`;
  const now = Date.now();
  if (
    gTokenCache.__wonderlandGraphToken &&
    gTokenCache.__wonderlandGraphToken.cacheKey === cacheKey &&
    gTokenCache.__wonderlandGraphToken.expiresAtMs > now + 60_000
  ) {
    return gTokenCache.__wonderlandGraphToken.accessToken;
  }

  const tokenUrl = `https://login.microsoftonline.com/${encodeURIComponent(tenantId)}/oauth2/v2.0/token`;
  const body = new URLSearchParams({
    client_id: clientId,
    client_secret: clientSecret,
    grant_type: "client_credentials",
    scope: "https://graph.microsoft.com/.default",
  });

  const resp = await fetch(tokenUrl, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded", Accept: "application/json" },
    body: body.toString(),
  });
  if (!resp.ok) {
    const errText = (await resp.text().catch(() => "")).slice(0, 200);
    throw new Error(`graph_token_failed_${resp.status}:${errText}`);
  }

  const json = (await resp.json()) as { access_token?: string; expires_in?: number };
  if (!json.access_token) {
    throw new Error("graph_token_missing_access_token");
  }
  const ttlMs = Math.max(120, Number(json.expires_in ?? 3599)) * 1000;
  gTokenCache.__wonderlandGraphToken = {
    accessToken: json.access_token,
    expiresAtMs: now + ttlMs,
    cacheKey,
  };
  return json.access_token;
}

export async function listSharePointItems(
  env: CloudflareWorkerEnv,
  listId: string,
  maxPages = 10
): Promise<SharePointRawListItem[]> {
  const siteId = readEnvValue(env, "M365_SHAREPOINT_SITE_ID");
  if (!siteId || !listId) {
    throw new Error("sharepoint_site_or_list_missing");
  }
  const token = await getGraphAccessToken(env);
  const items: SharePointRawListItem[] = [];
  let nextUrl: string | undefined =
    `https://graph.microsoft.com/v1.0/sites/${encodeURIComponent(siteId)}/lists/${encodeURIComponent(listId)}/items?$expand=fields&$top=200`;

  let pages = 0;
  while (nextUrl && pages < maxPages) {
    pages += 1;
    const resp = await fetch(nextUrl, {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
      },
    });
    if (!resp.ok) {
      const errText = (await resp.text().catch(() => "")).slice(0, 200);
      throw new Error(`graph_list_items_failed_${resp.status}:${errText}`);
    }
    const json = (await resp.json()) as {
      value?: Array<{ id?: string; eTag?: string; fields?: Record<string, unknown> }>;
      "@odata.nextLink"?: string;
    };
    for (const entry of json.value ?? []) {
      if (entry.id) {
        items.push({
          id: String(entry.id),
          eTag: typeof entry.eTag === "string" ? entry.eTag : undefined,
          fields: entry.fields ?? {},
        });
      }
    }
    nextUrl = json["@odata.nextLink"];
  }
  return items;
}

export async function createSharePointItem(
  env: CloudflareWorkerEnv,
  listId: string,
  fields: Record<string, unknown>
): Promise<{ id: string; eTag?: string }> {
  const siteId = readEnvValue(env, "M365_SHAREPOINT_SITE_ID");
  if (!siteId || !listId) {
    throw new Error("sharepoint_site_or_list_missing");
  }
  const token = await getGraphAccessToken(env);
  const url = `https://graph.microsoft.com/v1.0/sites/${encodeURIComponent(siteId)}/lists/${encodeURIComponent(listId)}/items`;
  const resp = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({ fields }),
  });
  if (!resp.ok) {
    const errText = (await resp.text().catch(() => "")).slice(0, 240);
    throw new Error(`graph_create_item_failed_${resp.status}:${errText}`);
  }
  const json = (await resp.json()) as { id?: string; eTag?: string };
  if (!json.id) {
    throw new Error("graph_create_item_missing_id");
  }
  return { id: String(json.id), eTag: typeof json.eTag === "string" ? json.eTag : undefined };
}

export async function patchSharePointItem(
  env: CloudflareWorkerEnv,
  listId: string,
  itemId: string,
  fields: Record<string, unknown>
): Promise<void> {
  const siteId = readEnvValue(env, "M365_SHAREPOINT_SITE_ID");
  if (!siteId || !listId || !itemId) {
    throw new Error("sharepoint_site_list_or_item_missing");
  }
  const token = await getGraphAccessToken(env);
  const url = `https://graph.microsoft.com/v1.0/sites/${encodeURIComponent(siteId)}/lists/${encodeURIComponent(listId)}/items/${encodeURIComponent(itemId)}/fields`;
  const resp = await fetch(url, {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(fields),
  });
  if (!resp.ok) {
    const errText = (await resp.text().catch(() => "")).slice(0, 240);
    throw new Error(`graph_patch_item_failed_${resp.status}:${errText}`);
  }
}
