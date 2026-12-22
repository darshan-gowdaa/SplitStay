import { endpoint } from "@server/endpoint";
import { write } from "@server/modules/households/controller";
export const PATCH = endpoint(write("expenses"));
export const DELETE = endpoint(write("expenses"));
