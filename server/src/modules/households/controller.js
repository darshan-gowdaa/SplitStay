import { csv } from "../expenses/reports.js";
export function download(req, res) {
  res.attachment("splitstay.csv").send(csv(req.flat));
}
import { list, open, member, invite } from "./service.js";
export async function me(req, res) {
  res.json(await list(req.user));
}
export async function enter(req, res) {
  res.json(await open(req.user, req.body, req.path === "/join"));
}
export async function scope(req, res, next) {
  req.flat = await member(req.user, req.params.id);
  next();
}
import { change, summary } from "./actions.js";
export function read(req, res) {
  res.json(summary(req.flat, req.query));
}
export async function write(req, res) {
  res.json(
    await change(
      req.flat,
      req.user,
      req.method,
      req.path.split("/")[2],
      req.params.item,
      req.body,
    ),
  );
}
export async function issue(req, res) {
  res.json(await invite(req.flat, req.user));
}
