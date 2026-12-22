import { endpoint } from "@server/endpoint";
import { open } from "@server/modules/households/service";
export const POST = endpoint(({ user, body }) => open(user, body, false));
