import { rateLimit } from "express-rate-limit";
export const limit = () =>
  rateLimit({
    windowMs: 600000,
    limit: 20,
    message: { error: "Too many attempts. Try again in ten minutes." },
  });
