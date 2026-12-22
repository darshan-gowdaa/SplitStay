import { endpoint } from "@server/endpoint";
import { account } from "@server/modules/auth/controller";
export const POST = endpoint(account("login"), { guest: true });
