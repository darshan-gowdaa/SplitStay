import { User } from "./model.js";
import { randomUUID, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { check } from "../../middleware/errors.js";
export const DEMO_EMAIL_SUFFIX = "@demo.splitstay.invalid";
export const UPI_ID_REGEX = /^[a-zA-Z0-9._-]{2,80}@[a-zA-Z]{2,32}$/;
export const upiIdSchema = z
  .string()
  .trim()
  .max(120)
  .refine(
    (v) => v === "" || UPI_ID_REGEX.test(v),
    "Enter a valid UPI ID (e.g. name@bank)",
  );
export function profile(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    upiId: user.upiId || "",
    hasQr: Boolean(user.hasQr),
  };
}
const login = z.strictObject({
  email: z.email().max(254).toLowerCase(),
  password: z.string().min(10).max(128),
});
export async function authenticate(input, register, key) {
  const { name, email, password } = (
    register ? login.extend({ name: z.string().trim().min(1).max(48) }) : login
  ).parse(input);
  if (register)
    check(!email.endsWith(DEMO_EMAIL_SUFFIX), "Use a non-demo email address");
  let user = register ? null : await User.findOne({ email });
  const [salt, hash] = user?.hash.split(":") ?? [randomUUID()];
  const bytes = await promisify(scrypt)(password, salt, 64, {
    N: 32768,
    r: 8,
    p: 1,
    maxmem: 64 * 1024 * 1024,
  });
  if (register)
    user = new User({
      name, email, hash: salt + ":" + bytes.toString("hex"),
      preferencesOnboardingPending: true,
    });
  else
    check(
      !user?.demo && hash && timingSafeEqual(bytes, Buffer.from(hash, "hex")),
      "Invalid login",
      401,
    );
  user.session = randomUUID();
  await user.save();
  return sign(user.id, user.session, key);
}

export async function finishPreferencesOnboarding(user) {
  if (user.preferencesOnboardingPending) {
    await User.updateOne({ _id: user.id }, { $unset: { preferencesOnboardingPending: 1 } });
  }
}
/** Independent sessions keep one demo visitor's logout local to their browser. */
export async function demoToken(user, key) {
  const sid = randomUUID();
  await User.updateOne(
    { _id: user.id, demo: true },
    { $push: { demoSessions: { $each: [sid], $slice: -100 } } },
  );
  return sign(user.id, sid, key);
}
const OBJECT_ID_RE = /^[a-f0-9]{24}$/;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function safeEqual(a, b) {
  if (typeof a !== "string" || typeof b !== "string") return false;
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  return bufA.length === bufB.length && timingSafeEqual(bufA, bufB);
}

function sign(sub, sid, key) {
  return jwt.sign({ sub, sid, jti: randomUUID() }, key, {
    algorithm: "HS256",
    expiresIn: "7d",
    issuer: "splitstay",
    audience: "splitstay",
  });
}
export async function current(token, key) {
  if (!token) return null;
  let payload;
  try {
    payload = jwt.verify(token, key, {
      algorithms: ["HS256"],
      issuer: "splitstay",
      audience: "splitstay",
      maxAge: "7d",
    });
  } catch {
    return null;
  }
  if (
    typeof payload?.sub !== "string" ||
    !OBJECT_ID_RE.test(payload.sub) ||
    typeof payload?.sid !== "string" ||
    !UUID_RE.test(payload.sid)
  )
    return null;
  const user = await User.findById(payload.sub);
  if (!user) return null;
  if (!user.demo) return safeEqual(user.session, payload.sid) ? user : null;
  if (
    process.env.ENABLE_DEMO !== "true" ||
    !user.demoSessions?.some((sid) => safeEqual(sid, payload.sid))
  )
    return null;
  user.$locals.demoSid = payload.sid;
  return user;
}
export async function logout(user) {
  if (user?.demo) {
    await User.updateOne(
      { _id: user.id },
      { $pull: { demoSessions: user.$locals.demoSid } },
    );
    return;
  }
  if (user)
    await User.updateOne(
      { _id: user.id, session: user.session },
      { $unset: { session: 1 } },
    );
}
