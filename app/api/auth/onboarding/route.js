import { z } from "zod";
import { endpoint } from "@server/endpoint";
import { finishPreferencesOnboarding } from "@server/modules/auth/service";

export const PATCH = endpoint(async ({ user, body }) => {
  z.strictObject({}).parse(body);
  await finishPreferencesOnboarding(user);
  return { ok: true };
});
