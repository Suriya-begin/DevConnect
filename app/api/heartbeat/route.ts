// Real-time online count via heartbeat polling.
// Uses a module-level singleton so it survives Next.js hot reloads in dev.
const store: Map<string, number> =
  (global as any).__dc_online ?? ((global as any).__dc_online = new Map<string, number>());

const TTL = 5 * 60 * 1000; // 5 minutes

function prune() {
  const cutoff = Date.now() - TTL;
  for (const [id, ts] of store) {
    if (ts < cutoff) store.delete(id);
  }
}

export async function GET() {
  prune();
  return Response.json({ online: store.size });
}

export async function POST(req: Request) {
  const { id } = await req.json().catch(() => ({ id: null }));
  if (id && typeof id === "string") {
    store.set(id, Date.now());
  }
  prune();
  return Response.json({ online: store.size });
}
