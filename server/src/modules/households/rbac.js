import { check } from "../../middleware/errors.js";

export const ROLES = Object.freeze({
  ADMIN: "admin",
  MEMBER: "member",
});

export const PERMISSIONS = Object.freeze({
  INVITE_MANAGE: [ROLES.ADMIN],
  MEMBER_REMOVE: [ROLES.ADMIN],
  EXPENSE_EDIT_ANY: [ROLES.ADMIN],
  CHORE_EDIT_ANY: [ROLES.ADMIN],
  NOTE_DELETE_ANY: [ROLES.ADMIN],
});

export function roleOf(flat, uid) {
  return flat?.members?.find((m) => m.uid === uid)?.role || null;
}

export function hasPermission(flat, uid, permission) {
  const role = roleOf(flat, uid);
  const allowed = PERMISSIONS[permission];
  return Boolean(role && allowed && allowed.includes(role));
}

export function requirePermission(flat, uid, permission, message = "Admin only") {
  check(hasPermission(flat, uid, permission), message, 403);
}

export function canActOnRecord(flat, uid, ownerId, permission) {
  return ownerId === uid || hasPermission(flat, uid, permission);
}
