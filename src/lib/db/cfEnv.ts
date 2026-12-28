export interface D1PreparedStatementLike {
  bind(...values: unknown[]): D1PreparedStatementLike;
  first<T = Record<string, unknown>>(): Promise<T | null>;
  all<T = Record<string, unknown>>(): Promise<{ results?: T[] }>;
  run(): Promise<unknown>;
}

export interface D1DatabaseLike {
  prepare(sql: string): D1PreparedStatementLike;
  batch?(statements: D1PreparedStatementLike[]): Promise<unknown[]>;
}

export type EmailAddressLike = string | { email: string; name?: string };

export interface EmailSendMessageLike {
  from: EmailAddressLike;
  to: EmailAddressLike | EmailAddressLike[];
  cc?: EmailAddressLike | EmailAddressLike[];
  bcc?: EmailAddressLike | EmailAddressLike[];
  replyTo?: EmailAddressLike;
  subject: string;
  html: string;
  text: string;
}

export interface EmailSendBindingLike {
  send(message: EmailSendMessageLike): Promise<{ messageId?: string } | unknown>;
}

export interface CloudflareWorkerEnv {
  DB?: D1DatabaseLike;
  EMAIL?: EmailSendBindingLike;
  NOTIFY_FROM?: string;
  NOTIFY_TO?: string;
  ADMIN_API_TOKEN?: string;
  AUTH_SESSION_SECRET?: string;
  AUTH_BASE_URL?: string;
  GOOGLE_CLIENT_ID?: string;
  GOOGLE_CLIENT_SECRET?: string;
  MICROSOFT_CLIENT_ID?: string;
  MICROSOFT_CLIENT_SECRET?: string;
  MICROSOFT_TENANT_ID?: string;
  ALLOW_DEV_MOCK_OAUTH?: string;
  M365_TENANT_ID?: string;
  M365_GRAPH_CLIENT_ID?: string;
  M365_GRAPH_CLIENT_SECRET?: string;
  M365_SHAREPOINT_SITE_ID?: string;
  M365_SP_LIST_METADATA_ID?: string;
  M365_SP_LIST_TEMPLATES_ID?: string;
  M365_SP_LIST_CLAIMS_ID?: string;
}

/**
 * Safely retrieves Cloudflare Worker bindings when running inside workerd/vinext.
 * Returns an empty object in environments where `cloudflare:workers` is unavailable.
 */
export async function getCloudflareEnv(): Promise<CloudflareWorkerEnv> {
  try {
    const mod = (await import("cloudflare:workers")) as unknown as {
      env?: CloudflareWorkerEnv;
    };
    return mod.env ?? {};
  } catch {
    return {};
  }
}
