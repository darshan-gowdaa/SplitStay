import { endpoint } from "@server/endpoint";
import { list } from "@server/modules/households/service";
export const GET = endpoint(({ user }) => list(user), { guest: true });
