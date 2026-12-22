import { ZodError } from "zod";
export function check(ok, message, status = 400) {
  if (!ok) throw Object.assign(new Error(message), { status });
}
export function errors(err, req, res, _next) {
  if (err instanceof ZodError)
    return res
      .status(400)
      .json({
        error: err.issues[0].path.join(".") + " " + err.issues[0].message,
      });
  if (err.code === 11000)
    return res.status(409).json({ error: "Email already registered" });
  if (err.name === "VersionError")
    return res
      .status(409)
      .json({ error: "Flat changed. Refresh and try again." });
  res
    .status(err.status || 500)
    .json({
      error: err.type
        ? "Invalid request"
        : err.status
          ? err.message
          : "Server error",
    });
}
