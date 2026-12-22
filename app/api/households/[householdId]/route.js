import { endpoint } from "@server/endpoint";
import { read } from "@server/modules/households/controller";
export const GET = endpoint(read);
