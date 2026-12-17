import { cmsEnabled, cmsFetch, cmsUnavailable } from '@/lib/cms';
import { sql } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function GET() {
  if (cmsEnabled()) {
    try {
      const response = await cmsFetch('/health/ready', { signal: AbortSignal.timeout(3000) });
      if (response.ok) return Response.json({ ok: true });
    } catch {
      return cmsUnavailable('{"ok":false}', { 'Content-Type': 'application/json' });
    }
    return cmsUnavailable('{"ok":false}', { 'Content-Type': 'application/json' });
  }
  try {
    const { db } = await import("@/db");
    await db.execute(sql`select 1`);
    return Response.json({ ok: true });
  } catch {
    return Response.json({ ok: false }, { status: 500 });
  }
}
