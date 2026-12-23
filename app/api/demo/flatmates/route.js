import { z } from "zod";
import { endpoint } from "@server/endpoint";
import { check } from "@server/middleware/errors";
import { demoToken } from "@server/modules/auth/service";
import { session } from "@server/modules/auth/controller";
import { DEMO_NAMES, ensureLiveDemo } from "@server/../scripts/seed";

const demoPick = z.strictObject({ name: z.string().trim().min(1).max(48) });
const liveEnabled = () => process.env.ENABLE_DEMO === "true";

export const GET = endpoint(
  () => {
    check(liveEnabled(), "Demo unavailable", 404);
    return { people: DEMO_NAMES };
  },
  { guest: true },
);

export const POST = endpoint(
  async ({ body }) => {
    const { name } = demoPick.parse(body);
    check(liveEnabled(), "Demo unavailable", 404);
    check(DEMO_NAMES.includes(name), "Unknown demo member");
    const { users, flatId } = await ensureLiveDemo();
    const user = users.find((u) => u.name === name);
    check(user, "Unknown demo member");
    const token = await demoToken(user, process.env.JWT_SECRET);
    return session(token, { id: flatId });
  },
  { guest: true },
);
