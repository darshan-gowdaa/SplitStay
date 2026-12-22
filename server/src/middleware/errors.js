import { ZodError } from "zod";
export function check(ok, message, status = 400) {
  if (!ok) throw Object.assign(new Error(message), { status, show: true });
}
export function errors(err) {
  let status = 500,
    error = "Server error";
  if (err instanceof ZodError) {
    status = 400;
    error = err.issues[0].path.join(".") + " " + err.issues[0].message;
  } else if (err.code === 11000) {
    status = 409;
    error = "Email already registered";
  } else if (err.name === "VersionError") {
    status = 409;
    error = "Flat changed. Refresh and try again.";
  } else if (err.show) {
    status = err.status;
    error = err.message;
  } else console.error("API request failed", err.name);
  return Response.json({ error }, { status });
}
