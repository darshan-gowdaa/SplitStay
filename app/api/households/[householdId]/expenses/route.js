import { endpoint } from "@server/endpoint";
import { write } from "@server/modules/households/controller";
import { browse } from "@server/modules/expenses/controller";
export const GET = endpoint(browse);
export const POST = endpoint(write("expenses"));
