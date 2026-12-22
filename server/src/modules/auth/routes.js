import { Router } from "express";
import { account } from "./controller.js";
import { limit } from "../../middleware/limit.js";
export const auth = Router()
  .post(["/register", "/login"], limit(), account)
  .post("/logout", account);
