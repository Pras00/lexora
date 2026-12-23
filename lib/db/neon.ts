import { neon, type NeonQueryFunction } from '@neondatabase/serverless';

let cachedSql: NeonQueryFunction<false, false> | null = null;
let cachedUrl: string | null = null;

export type SqlValue =
  | string
  | number
  | boolean
  | null
  | undefined
  | Date
  | object;

/**
 * Mendapatkan instance koneksi NeonDB Serverless (HTTP Pooling)
 */
export function getDb(): NeonQueryFunction<false, false> {
  const rawUrl = process.env.DATABASE_URL;
  if (!rawUrl) {
    throw new Error('DATABASE_URL environment variable is missing.');
  }

  // Sanitasi URL: bersihkan parameter channel_binding yang tidak kompatibel dengan HTTP fetch driver
  const sanitizedUrl = rawUrl.replaceAll(/[?&]channel_binding=[^&]+/g, '');

  if (cachedSql && cachedUrl === sanitizedUrl) {
    return cachedSql;
  }

  cachedUrl = sanitizedUrl;
  cachedSql = neon(sanitizedUrl);
  return cachedSql;
}

/**
 * Tagged template helper untuk query SQL langsung ke NeonDB dengan ketahanan otomatis (auto-retry).
 */
export const sql = async (
  strings: TemplateStringsArray,
  ...values: SqlValue[]
): Promise<Record<string, unknown>[]> => {
  const db = getDb();

  try {
    const result = await db(strings, ...values);
    return result as Record<string, unknown>[];
  } catch (err: unknown) {
    const errorMessage = err instanceof Error ? err.message : String(err);
    const isTransientError =
      errorMessage.includes('fetch failed') ||
      errorMessage.includes('ConnectTimeoutError') ||
      errorMessage.includes('timeout') ||
      errorMessage.includes('ECONNRESET');

    if (!isTransientError) {
      throw err;
    }

    await new Promise((resolve) => setTimeout(resolve, 800));
    const retryResult = await db(strings, ...values);
    return retryResult as Record<string, unknown>[];
  }
};

/**
 * Helper query bertipe agar pemanggil tidak perlu mengulang cast `as unknown as`.
 */
export async function queryRows<T>(
  strings: TemplateStringsArray,
  ...values: SqlValue[]
): Promise<T[]> {
  const rows = await sql(strings, ...values);
  return rows as unknown as T[];
}
