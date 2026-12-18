const ActivityLog = require("../models/ActivityLog");
const { escapeRegex, paginateModel } = require("../utils/pagination");

async function getActivityLogs(req, res, next) {
  try {
    const { entityType, action, entityId, search, fromDate, toDate } =
      req.query;
    const filter = { userId: req.user._id };

    if (entityType) filter.entityType = String(entityType);
    if (action) filter.action = String(action);
    if (entityId) filter.entityId = entityId;

    if (search && String(search).trim()) {
      filter.summary = new RegExp(escapeRegex(search), "i");
    }

    if (fromDate || toDate) {
      filter.createdAt = {};
      if (fromDate)
        filter.createdAt.$gte = new Date(`${fromDate}T00:00:00.000Z`);
      if (toDate) filter.createdAt.$lte = new Date(`${toDate}T23:59:59.999Z`);
    }

    const result = await paginateModel(ActivityLog, filter, {
      query: req.query,
      defaultLimit: 20,
      maxLimit: 100,
      allowedSortFields: ["createdAt"],
      defaultSortBy: "createdAt",
      defaultSortOrder: "desc",
    });

    return res.json(result);
  } catch (err) {
    return next(err);
  }
}

module.exports = { getActivityLogs };
