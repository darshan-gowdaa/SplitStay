const REDACTED_KEY =
  /(secret|token|cookie|authorization|password|passwd|api[-_]?key|jwt|stack|credential|mongo[-_]?uri|connection[-_]?string|private[-_]?key|session(?:[-_]?id)?$)/i;

const RESERVED_KEYS = new Set(["level", "ts", "event"]);

function sanitize(value, seen = new WeakSet()) {
  if (value instanceof Error) {
    return {
      errorName: value.name || "Error",
      message: String(value.message ?? ""),
    };
  }
  if (value instanceof Date) return value.toISOString();
  if (typeof value === "bigint") return value.toString();
  if (value === null || typeof value !== "object") return value;
  if (seen.has(value)) return "[Circular]";
  seen.add(value);
  if (Array.isArray(value)) return value.map((item) => sanitize(item, seen));
  const out = {};
  for (const [key, val] of Object.entries(value)) {
    if (REDACTED_KEY.test(key)) continue;
    if (typeof val === "function" || val === undefined) continue;
    out[key] = sanitize(val, seen);
  }
  return out;
}

export function logError(event, meta) {
  let safeMeta = {};
  if (meta instanceof Error) {
    safeMeta = sanitize(meta);
  } else if (meta && typeof meta === "object" && !Array.isArray(meta)) {
    const cleaned = sanitize(meta);
    for (const key of Object.keys(cleaned)) {
      if (!RESERVED_KEYS.has(key)) safeMeta[key] = cleaned[key];
    }
  }
  const entry = {
    level: "error",
    ts: new Date().toISOString(),
    event: String(event),
    ...safeMeta,
  };
  let line;
  try {
    line = JSON.stringify(entry);
  } catch {
    line = JSON.stringify({
      level: "error",
      ts: entry.ts,
      event: entry.event,
    });
  }
  process.stderr.write(line + "\n");
}
