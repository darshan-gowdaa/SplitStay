import { z } from "zod";
import { check } from "../../middleware/errors.js";
export function complete(task, members) {
  if (!task.days) {
    task.done = true;
    return;
  }
  task.uid =
    members[
      (members.findIndex((m) => m.uid === task.uid) + 1) % members.length
    ].uid;
  const date = new Date(task.due);
  date.setUTCDate(date.getUTCDate() + task.days);
  task.due = date.toISOString().slice(0, 10);
}
export function chore(flat, user, input, id, owner, method = "PATCH") {
  if (id) {
    const task = flat.chores.id(id);
    check(task, "Chore not found", 404);
    if (method === "DELETE") {
      check(
        owner || task.uid === user.id,
        "Assigned member or admin only",
        403,
      );
      task.deleteOne();
      return "deleted chore " + task.title;
    }
    if (input && typeof input === "object" && "uid" in input) {
      check(!task.done, "Chore unavailable or already completed", 404);
      const { uid } = z.strictObject({ uid: z.string() }).parse(input);
      check(
        flat.members.some((m) => m.uid === uid),
        "Choose a current member",
      );
      check(
        owner || uid === user.id,
        "Members can claim chores for themselves; admins can reassign to anyone",
        403,
      );
      task.uid = uid;
      return (uid === user.id ? "claimed " : "reassigned ") + task.title;
    }
    check(
      !task.done && (owner || task.uid === user.id),
      "Assigned member or admin only",
      403,
    );
    complete(task, flat.members);
    return "completed " + task.title;
  }
  const data = z
    .strictObject({
      title: z.string().trim().min(1).max(80),
      due: z.iso.date(),
      uid: z.string(),
      days: z.union([
        z.literal(0),
        z.literal(1),
        z.literal(7),
        z.literal(14),
        z.literal(30),
      ]),
    })
    .parse(input);
  check(
    flat.members.some((m) => m.uid === data.uid),
    "Choose a member",
  );
  flat.chores.unshift(data);
  return "assigned " + data.title;
}
