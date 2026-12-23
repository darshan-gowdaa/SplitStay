import { rateLimit } from "express-rate-limit";
export const limit = (max = 20, windowMs = 600000) =>
  rateLimit({
    windowMs,
    limit: max,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: "Too many attempts. Try again shortly." },
  });
