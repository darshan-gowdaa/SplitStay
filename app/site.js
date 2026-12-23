export function site() {
  const raw =
    process.env.ORIGIN || process.env.VERCEL_PROJECT_PRODUCTION_URL || "";
  if (!raw) return null;
  const candidate = /^https?:\/\//i.test(raw) ? raw : "https://" + raw;
  try {
    return new URL(candidate).origin;
  } catch {
    return null;
  }
}
export function demoEnabled() {
  return process.env.ENABLE_DEMO === "true";
}
