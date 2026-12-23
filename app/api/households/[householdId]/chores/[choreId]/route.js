import { endpoint } from "@server/endpoint";
import { write } from "@server/modules/households/controller";
export const PATCH = endpoint(write("chores"));
export const DELETE = endpoint(write("chores"));
