export function site() {
  const origin = process.env.ORIGIN;
  return origin ? new URL(origin).origin : null;
}
export function demoEnabled() {
  return process.env.ENABLE_DEMO === "true";
}
