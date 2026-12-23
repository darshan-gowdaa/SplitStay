import { connectDb } from "./db.js";
import { current } from "./modules/auth/service.js";
import { member } from "./modules/households/service.js";
import { check, errors } from "./middleware/errors.js";
import {
  isProofUploadPath,
  MAX_PROOF_REQUEST_BYTES,
} from "./modules/settlements/proof.js";

async function payload(request, maxBytes = 16384) {
  if (!request.body) return {};
  const reader = request.body.getReader();
  let size = 0;
  const chunks = [];
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    size += value.length;
    check(size <= maxBytes, "Request too large", 413);
    chunks.push(value);
  }
  if (!size) return {};
  try {
    return JSON.parse(Buffer.concat(chunks).toString());
  } catch {
    check(false, "Invalid JSON");
  }
}
/** Every scoped route loads the membership-filtered household, including exports. */
export function endpoint(action, { guest = false } = {}) {
  return async (request, context) => {
    try {
      const params = (await context.params) ?? {};
      if (!["GET", "HEAD"].includes(request.method)) {
        check(
          request.headers.get("origin") === process.env.ORIGIN &&
            request.headers.get("x-splitstay") === "1",
          "Invalid origin or CSRF header",
          403,
        );
      }
      await connectDb();
      const user = await current(
        request.cookies.get("session")?.value,
        process.env.JWT_SECRET,
      );
      check(guest || user, "Log in again", 401);
      const flat = params.householdId
        ? await member(user, params.householdId)
        : null;
      const maxBytes =
        request.method === "POST" && isProofUploadPath(request.nextUrl?.pathname || "")
          ? MAX_PROOF_REQUEST_BYTES
          : 16384;
      const body = await payload(request, maxBytes);
      const result = await action({ request, user, flat, body, params });
      if (result instanceof Response) {
        result.headers.set("Cache-Control", "private, no-store");
        return result;
      }
      return Response.json(result, {
        headers: { "Cache-Control": "private, no-store" },
      });
    } catch (error) {
      return errors(error);
    }
  };
}
