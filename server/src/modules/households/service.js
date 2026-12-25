import { Flat } from "./model.js";
import { randomBytes, createHash } from "node:crypto";
import { z } from "zod";
import { check } from "../../middleware/errors.js";
const digest = (code) => createHash("sha256").update(code).digest("hex");
export async function list(user) {
  if (!user) return null;
  return {
    id: user.id,
    name: user.name,
    demo: Boolean(user.demo),
    preferencesOnboardingPending: Boolean(user.preferencesOnboardingPending),
    upiId: user.upiId || "",
    hasQr: Boolean(user.hasQr),
    flats: await Flat.find({ "members.uid": user.id }, "name")
      .sort({ _id: -1 })
      .limit(100),
  };
}
export async function open(user, input, join) {
  const member = {
    uid: user.id,
    name: user.name,
    role: join ? "member" : "admin",
    ...(user.upiId ? { upiId: user.upiId } : {}),
  };
  let flat;
  if (join) {
    const { code } = z
      .strictObject({ code: z.string().trim().regex(/^[A-Za-z0-9_-]{12}$/) })
      .parse(input);
    flat = await Flat.findOne({
      demo: user.demo ? true : { $ne: true },
      invite: digest(code),
      expires: { $gt: new Date() },
    });
    check(flat, "Invite invalid or expired");
    check(
      !flat.members.some((m) => m.uid === user.id) && flat.members.length < 30,
      "Already joined or flat full",
    );
  } else
    flat = new Flat(
      z.strictObject({ name: z.string().trim().min(1).max(60) }).parse(input),
    );
  if (!join) flat.demo = Boolean(user.demo);
  check(
    (await Flat.countDocuments({ "members.uid": user.id })) < 100,
    "Household limit reached",
  );
  flat.members.push(member);
  flat.activity.unshift(user.name + " joined");
  await flat.save();
  return { id: flat.id };
}
export async function member(user, id) {
  const flat = await Flat.findOne({
    _id: z
      .string()
      .regex(/^[a-f0-9]{24}$/)
      .parse(id),
    "members.uid": user.id,
  });
  check(flat, "Flat unavailable", 404);
  return flat;
}
export function admin(flat, id) {
  return flat.members.some((m) => m.uid === id && m.role === "admin");
}
export async function invite(flat, user) {
  check(admin(flat, user.id), "Admin only", 403);
  const code = randomBytes(9).toString("base64url");
  flat.invite = digest(code);
  flat.expires = new Date(Date.now() + 86400000);
  await flat.save();
  return { code, expires: flat.expires.toISOString() };
}
export async function revokeInvite(flat, user) {
  check(admin(flat, user.id), "Admin only", 403);
  flat.invite = undefined;
  flat.expires = undefined;
  await flat.save();
  return { ok: true };
}
