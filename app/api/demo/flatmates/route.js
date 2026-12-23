import mongoose from "mongoose";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { endpoint } from "@server/endpoint";
import { check } from "@server/middleware/errors";
import { authenticate } from "@server/modules/auth/service";
import { session } from "@server/modules/auth/controller";
import { DEMO_NAMES, ensureLiveDemo } from "@server/../scripts/seed";

const demoPick = z.strictObject({ name: z.string().trim().min(1).max(48) });
const liveEnabled = () => process.env.ENABLE_DEMO === "true";

function localDemo() {
  return mongoose.connection.demo || null;
}

export const GET = endpoint(
  () => {
    const data = localDemo();
    check(data || liveEnabled(), "Demo unavailable", 404);
    return { people: data ? data.people.map((p) => p.name) : DEMO_NAMES };
  },
  { guest: true },
);

export const POST = endpoint(
  async ({ body }) => {
    const { name } = demoPick.parse(body);
    const data = localDemo();
    if (data) {
      const person = data.people.find((p) => p.name === name);
      check(person, "Unknown demo member");
      const token = await authenticate(
        { email: person.email, password: person.password },
        false,
        process.env.JWT_SECRET,
      );
      return session(token, { id: data.flatId });
    }
    check(liveEnabled(), "Demo unavailable", 404);
    check(DEMO_NAMES.includes(name), "Unknown demo member");
    const { users, flatId } = await ensureLiveDemo();
    const user = users.find((u) => u.name === name);
    check(user, "Unknown demo member");
    const token = jwt.sign({ sub: user.id, sid: user.session }, process.env.JWT_SECRET, {
      expiresIn: "7d",
      issuer: "splitstay",
      audience: "splitstay",
    });
    return session(token, { id: flatId });
  },
  { guest: true },
);
