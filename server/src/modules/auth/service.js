import { User } from "./model.js";
import { randomUUID, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { check } from "../../middleware/errors.js";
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
  let user = register ? null : await User.findOne({ email });
  const [salt, hash] = user?.hash.split(":") ?? [randomUUID()];
  const bytes = await promisify(scrypt)(password, salt, 64, {
    N: 32768,
    r: 8,
    p: 1,
    maxmem: 64 * 1024 * 1024,
  });
  if (register)
    user = new User({ name, email, hash: salt + ":" + bytes.toString("hex") });
  else
    check(
      hash && timingSafeEqual(bytes, Buffer.from(hash, "hex")),
      "Invalid login",
      401,
    );
  user.session = randomUUID();
  await user.save();
  return jwt.sign({ sub: user.id, sid: user.session }, key, {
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
    });
  } catch {
    return null;
  }
  return User.findOne({ _id: payload.sub, session: payload.sid });
}
export async function logout(user) {
  if (user)
    await User.updateOne(
      { _id: user.id, session: user.session },
      { $unset: { session: 1 } },
    );
}
