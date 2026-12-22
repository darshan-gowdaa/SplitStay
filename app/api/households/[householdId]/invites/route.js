import { endpoint } from "@server/endpoint";
import { invite, revokeInvite } from "@server/modules/households/service";
export const POST = endpoint(({ flat, user }) => invite(flat, user));
export const DELETE = endpoint(({ flat, user }) => revokeInvite(flat, user));
