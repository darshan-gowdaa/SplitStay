import mongoose from "mongoose";
import { endpoint } from "@server/endpoint";
import { check } from "@server/middleware/errors";
import { authenticate } from "@server/modules/auth/service";
import { session } from "@server/modules/auth/controller";
function demo() {
  const data = mongoose.connection.demo;
  check(data, "Demo unavailable", 404);
  return data;
}
export const GET = endpoint(
  () => ({ people: demo().people.map((p) => p.name) }),
  { guest: true },
);
export const POST = endpoint(
  async ({ body }) => {
    const { people, flatId } = demo();
    const person = people.find((p) => p.name === body?.name);
    check(person, "Unknown demo member");
    const token = await authenticate(
      { email: person.email, password: person.password },
      false,
      process.env.JWT_SECRET,
    );
    return session(token, { id: flatId });
  },
  { guest: true },
);
