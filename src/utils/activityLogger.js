const ActivityLog = require("../models/ActivityLog");

async function writeActivityLog({
  userId,
  entityType,
  entityId = null,
  action,
  summary,
  metadata = {},
}) {
  if (!userId || !entityType || !action || !summary) {
    console.warn("[ActivityLog] Thiếu tham số bắt buộc, bỏ qua ghi log.");
    return null;
  }

  try {
    return await ActivityLog.create({
      userId,
      entityType,
      entityId,
      action,
      summary: String(summary).trim(),
      metadata,
    });
  } catch (err) {
    console.error("[ActivityLog] Không thể ghi log:", err.message);
    return null;
  }
}

module.exports = { writeActivityLog };
