import { endpoint } from "@server/endpoint";
import { logError } from "@server/logger";
import { check } from "@server/middleware/errors";
import { User } from "@server/modules/auth/model";
import { UserQr } from "@server/modules/auth/qr-model";
import { Flat } from "@server/modules/households/model";
import { decodeProof, toImageBuffer } from "@server/modules/settlements/proof";
import { z } from "zod";

export const GET = endpoint(async ({ request, user }) => {
  const rawUid =
    request.nextUrl?.searchParams?.get("uid") ??
    new URL(request.url).searchParams.get("uid");
  let targetUid = user.id;
  if (rawUid && rawUid !== user.id) {
    targetUid = z
      .string()
      .regex(/^[a-f0-9]{24}$/)
      .parse(rawUid);
    const shared = await Flat.exists({
      "members.uid": { $all: [user.id, targetUid] },
    });
    check(shared, "QR code unavailable", 404);
  }
  const doc = await UserQr.findOne({ uid: targetUid }).lean();
  check(doc, "No UPI QR screenshot uploaded", 404);
  return new Response(toImageBuffer(doc.data), {
    headers: {
      "Content-Type": doc.mimeType,
      "X-Content-Type-Options": "nosniff",
      "Content-Disposition": "inline",
      "Cache-Control": "private, no-store",
    },
  });
});

export const POST = endpoint(async ({ user, body }) => {
  const parsed = z.strictObject({ proof: z.unknown() }).parse(body);
  const proofDoc = decodeProof(parsed.proof);
  const prevHasQr = Boolean(user.hasQr);
  await User.updateOne({ _id: user.id }, { $set: { hasQr: true } });
  try {
    await UserQr.findOneAndUpdate(
      { uid: user.id },
      { uid: user.id, ...proofDoc, updatedAt: new Date() },
      { upsert: true, returnDocument: "after" },
    );
  } catch (err) {
    try {
      await User.updateOne({ _id: user.id }, { $set: { hasQr: prevHasQr } });
    } catch (revertErr) {
      logError("profile.qr_rollback_failed", {
        action: "upload",
        error: revertErr,
      });
    }
    throw err;
  }
  return { ok: true };
});

export const DELETE = endpoint(async ({ user }) => {
  const prevHasQr = Boolean(user.hasQr);
  await User.updateOne({ _id: user.id }, { $set: { hasQr: false } });
  try {
    await UserQr.deleteOne({ uid: user.id });
  } catch (err) {
    try {
      await User.updateOne({ _id: user.id }, { $set: { hasQr: prevHasQr } });
    } catch (revertErr) {
      logError("profile.qr_rollback_failed", {
        action: "delete",
        error: revertErr,
      });
    }
    throw err;
  }
  return { ok: true };
});
