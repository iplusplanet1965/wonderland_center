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

export interface CloudflareWorkerEnv {
  DB?: D1DatabaseLike;
  EMAIL?: { send(message: unknown): Promise<unknown> };
  NOTIFY_FROM?: string;
  NOTIFY_TO?: string;
  ADMIN_API_TOKEN?: string;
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
