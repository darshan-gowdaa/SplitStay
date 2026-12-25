import { endpoint } from "@server/endpoint";
import { logError } from "@server/logger";
import { User } from "@server/modules/auth/model";
import { profile, upiIdSchema } from "@server/modules/auth/service";
import { Flat } from "@server/modules/households/model";
import { z } from "zod";

export const GET = endpoint(({ user }) => profile(user));

export const PATCH = endpoint(async ({ user, body }) => {
  const { upiId } = z.strictObject({ upiId: upiIdSchema }).parse(body);
  const prevUpi = user.upiId || "";
  await User.updateOne(
    { _id: user.id },
    upiId ? { $set: { upiId } } : { $unset: { upiId: 1 } },
  );
  try {
    await Flat.updateMany(
      { "members.uid": user.id },
      upiId
        ? { $set: { "members.$[m].upiId": upiId } }
        : { $unset: { "members.$[m].upiId": 1 } },
      { arrayFilters: [{ "m.uid": user.id }] },
    );
  } catch (err) {
    try {
      await User.updateOne(
        { _id: user.id },
        prevUpi ? { $set: { upiId: prevUpi } } : { $unset: { upiId: 1 } },
      );
    } catch (revertErr) {
      logError("profile.upi_rollback_failed", { error: revertErr });
    }
    throw err;
  }
  return { ok: true, upiId: upiId || "" };
});
