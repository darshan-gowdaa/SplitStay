import { NextResponse } from "next/server";
import { authenticate, logout } from "./service.js";
export function session(token, data = { ok: true }) {
  const result = NextResponse.json(data);
  result.cookies.set("session", token, {
    path: "/",
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.ORIGIN.startsWith("https:"),
    maxAge: token ? 604800 : 0,
  });
  return result;
}
export function account(action) {
  return async ({ user, body }) => {
    if (action === "logout") {
      await logout(user);
      return session("");
    }
    return session(
      await authenticate(body, action === "register", process.env.JWT_SECRET),
    );
  };
}
