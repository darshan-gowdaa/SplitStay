import { authenticate, current, logout } from "./service.js";
export async function identify(req, res, next) {
  req.user = await current(req.cookies.session, req.app.locals.key);
  next();
}
export async function account(req, res) {
  const options = {
    httpOnly: true,
    sameSite: "strict",
    secure: req.app.locals.secure,
  };
  if (req.path === "/logout") {
    await logout(req.user);
    res.clearCookie("session", options);
  } else
    res.cookie(
      "session",
      await authenticate(
        req.body,
        req.path === "/register",
        req.app.locals.key,
      ),
      { ...options, maxAge: 604800000 },
    );
  res.json({ ok: true });
}
