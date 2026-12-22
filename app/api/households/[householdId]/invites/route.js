import { endpoint } from "@server/endpoint";
import { invite } from "@server/modules/households/service";
export const POST = endpoint(({ flat, user }) => invite(flat, user));
