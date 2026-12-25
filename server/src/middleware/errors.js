import { ZodError } from "zod";
import { logError } from "../logger.js";
export function check(ok, message, status = 400) {
  if (!ok) throw Object.assign(new Error(message), { status, show: true });
}
export function errors(err) {
  let status = 500,
    error = "Server error";
  if (err instanceof ZodError) {
    status = 400;
    const path = err.issues[0].path.join(".");
    error = path ? path + " " + err.issues[0].message : err.issues[0].message;
  } else if (err.code === 11000) {
    status = 409;
    error = err.keyPattern?.email
      ? "Email already registered"
      : "Record already exists";
  } else if (err.name === "VersionError") {
    status = 409;
    error = "Flat changed. Refresh and try again.";
  } else if (err.show) {
    status = err.status;
    error = err.message;
  } else logError("api.request_failed", { errorName: err?.name || "Error" });
  return Response.json({ error }, { status });
}
