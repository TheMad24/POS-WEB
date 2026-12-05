import AuditLog from "../models/AuditLog.js";

export const audit = (user, action, targetType, targetId, meta) =>
  AuditLog.create({ actor: user.id, action, targetType, targetId, meta });