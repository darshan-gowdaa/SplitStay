import { endpoint } from "@server/endpoint";
import { write } from "@server/modules/households/controller";
export const DELETE = endpoint(write("shopping"));
