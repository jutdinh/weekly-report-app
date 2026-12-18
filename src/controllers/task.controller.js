const mongoose = require("mongoose");
const Project = require("../models/Project");
const Task = require("../models/Task");
const { writeActivityLog } = require("../utils/activityLogger");
const { escapeRegex, paginateModel } = require("../utils/pagination");

const TASK_SORT_FIELDS = [
  "order",
  "updatedAt",
  "createdAt",
  "progress",
  "title",
  "startDate",
  "endDate",
];

const PROJECT_POPULATE = {
  path: "projectId",
  select: "_id name version platforms platformOtherText isArchived",
};

const ALLOWED_FIELDS = [
  "projectId",
  "status",
  "order",
  "code",
  "title",
  "details",
  "docLink",
  "fileName",
  "startDate",
  "endDate",
  "logs",
  "progress",
  "supportIssue",
  "isPendingPreviousWeek",
  "pendingStatus",
  "nextStep",
  "requiredEndDate",
];

function sortLogsAsc(logs = []) {
  return [...logs].sort((a, b) =>
    String(a.date || "").localeCompare(String(b.date || "")),
  );
}

function normalizeProgress(value) {
  const num = Number(value);
  if (Number.isNaN(num)) return 0;
  return Math.min(100, Math.max(0, Math.round(num)));
}

function pickTaskPayload(body = {}) {
  const data = {};
  for (const field of ALLOWED_FIELDS) {
    if (body[field] !== undefined) {
      data[field] = body[field];
    }
  }

  if (data.code !== undefined) {
    data.code = String(data.code).trim() || Task.DEFAULT_CODE;
  }

  if (data.progress !== undefined) {
    data.progress = normalizeProgress(data.progress);
  }

  if (Array.isArray(data.logs)) {
    data.logs = sortLogsAsc(
      data.logs.map((item) => ({
        ...(item._id ? { _id: item._id } : {}),
        date: String(item.date || "").trim(),
        hours: Math.max(0, Number(item.hours) || 0),
        note: String(item.note || "").trim(),
        ...(item.loggedAt ? { loggedAt: item.loggedAt } : {}),
      })),
    );
  }

  // Đồng bộ status <-> progress <-> isPendingPreviousWeek
  if (data.status === "done") {
    data.progress = 100;
    data.isPendingPreviousWeek = false;
  } else if (data.status === "pending") {
    data.isPendingPreviousWeek = true;
  } else if (data.isPendingPreviousWeek === true && !data.status) {
    data.status = "pending";
  }

  if (data.isPendingPreviousWeek === false) {
    data.pendingStatus = "";
    data.nextStep = "";
    data.requiredEndDate = "";
  }

  return data;
}

function calcHoursInRange(logs = [], fromDate, toDate) {
  return logs.reduce((sum, item) => {
    if (fromDate && item.date < fromDate) return sum;
    if (toDate && item.date > toDate) return sum;
    return sum + (Number(item.hours) || 0);
  }, 0);
}

function enrichTask(task, fromDate, toDate) {
  const logs = sortLogsAsc(task.logs || []);
  const totalHours = calcHoursInRange(logs);
  const periodHours =
    fromDate || toDate ? calcHoursInRange(logs, fromDate, toDate) : totalHours;

  return {
    ...task,
    logs,
    totalHours: Number(totalHours.toFixed(2)),
    periodHours: Number(periodHours.toFixed(2)),
  };
}

// GET /api/tasks?page=1&limit=50&fromDate=2026-12-14&toDate=2026-12-20&projectId=...&status=...&search=...
async function getTasks(req, res, next) {
  try {
    const { fromDate, toDate, strictLogs, projectId, status, pending, search } =
      req.query;

    const from = fromDate ? String(fromDate).trim() : "";
    const to = toDate ? String(toDate).trim() : "";

    if (from && to && from > to) {
      return res.status(400).json({
        code: "INVALID_DATE_RANGE",
        message: "Khoảng thời gian không hợp lệ",
      });
    }

    const andConditions = [{ userId: req.user._id }];

    if (projectId && mongoose.Types.ObjectId.isValid(String(projectId))) {
      andConditions.push({ projectId: String(projectId) });
    }

    if (status && Task.STATUSES.includes(String(status))) {
      andConditions.push({ status: String(status) });
    }

    if (pending === "true") {
      andConditions.push({
        $or: [{ isPendingPreviousWeek: true }, { status: "pending" }],
      });
    } else if (pending === "false") {
      andConditions.push({ isPendingPreviousWeek: false });
    }

    if (from || to) {
      const dateCond = {};
      if (from) dateCond.$gte = from;
      if (to) dateCond.$lte = to;

      if (strictLogs === "true") {
        andConditions.push({ logs: { $elemMatch: { date: dateCond } } });
      } else {
        andConditions.push({
          $or: [
            { logs: { $elemMatch: { date: dateCond } } },
            {
              logs: { $size: 0 },
              status: { $in: ["todo", "in_progress", "pending"] },
            },
            { status: "pending" },
          ],
        });
      }
    }

    if (search && String(search).trim()) {
      const regex = new RegExp(escapeRegex(search), "i");
      andConditions.push({
        $or: [
          { title: regex },
          { code: regex },
          { details: regex },
          { supportIssue: regex },
          { fileName: regex },
        ],
      });
    }

    const filter =
      andConditions.length === 1 ? andConditions[0] : { $and: andConditions };

    const [result, summaryTasks] = await Promise.all([
      paginateModel(Task, filter, {
        query: req.query,
        defaultLimit: 50,
        maxLimit: 100,
        allowedSortFields: TASK_SORT_FIELDS,
        defaultSortBy: "order",
        defaultSortOrder: "asc",
        populate: PROJECT_POPULATE,
      }),
      Task.find(filter)
        .select("status logs progress isPendingPreviousWeek")
        .lean(),
    ]);

    const byStatus = { todo: 0, in_progress: 0, pending: 0, done: 0 };
    let totalPeriodHours = 0;

    for (const item of summaryTasks) {
      if (byStatus[item.status] !== undefined) {
        byStatus[item.status] += 1;
      }
      totalPeriodHours += calcHoursInRange(item.logs || [], from, to);
    }

    return res.json({
      items: result.items.map((item) => enrichTask(item, from, to)),
      pagination: result.pagination,
      summary: {
        totalTasks: summaryTasks.length,
        totalPeriodHours: Number(totalPeriodHours.toFixed(2)),
        byStatus,
      },
    });
  } catch (err) {
    return next(err);
  }
}

// GET /api/tasks/:id
async function getTaskById(req, res, next) {
  try {
    const task = await Task.findOne({
      _id: req.params.id,
      userId: req.user._id,
    })
      .populate(PROJECT_POPULATE)
      .lean();

    if (!task) {
      return res.status(404).json({
        code: "TASK_NOT_FOUND",
        message: "Không tìm thấy công việc",
      });
    }

    return res.json(enrichTask(task));
  } catch (err) {
    return next(err);
  }
}

// POST /api/tasks
async function createTask(req, res, next) {
  try {
    const payload = pickTaskPayload(req.body);

    const project = await Project.findOne({
      _id: payload.projectId,
      userId: req.user._id,
    }).lean();

    if (!project) {
      return res.status(404).json({
        code: "PROJECT_NOT_FOUND",
        message: "Không tìm thấy dự án",
      });
    }

    const targetStatus = payload.status || "todo";
    if (payload.order === undefined) {
      const lastInCol = await Task.findOne({
        userId: req.user._id,
        status: targetStatus,
      })
        .sort({ order: -1 })
        .select("order")
        .lean();
      payload.order = lastInCol ? lastInCol.order + 1 : 0;
    }

    const created = await Task.create({
      ...payload,
      status: targetStatus,
      userId: req.user._id,
    });

    await writeActivityLog({
      userId: req.user._id,
      entityType: "task",
      entityId: created._id,
      action: "CREATE",
      summary: `Tạo công việc [${created.code}] ${created.title}`,
      metadata: {
        code: created.code,
        title: created.title,
        projectId: project._id,
        projectName: project.name,
        status: created.status,
      },
    });

    const populated = await Task.findById(created._id)
      .populate(PROJECT_POPULATE)
      .lean();

    return res.status(201).json(enrichTask(populated));
  } catch (err) {
    return next(err);
  }
}

// PUT /api/tasks/:id
async function updateTask(req, res, next) {
  try {
    const payload = pickTaskPayload(req.body);

    if (payload.projectId) {
      const project = await Project.findOne({
        _id: payload.projectId,
        userId: req.user._id,
      }).lean();

      if (!project) {
        return res.status(404).json({
          code: "PROJECT_NOT_FOUND",
          message: "Không tìm thấy dự án",
        });
      }
    }

    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      { $set: payload },
      { new: true, runValidators: true },
    )
      .populate(PROJECT_POPULATE)
      .lean();

    if (!task) {
      return res.status(404).json({
        code: "TASK_NOT_FOUND",
        message: "Không tìm thấy công việc",
      });
    }

    await writeActivityLog({
      userId: req.user._id,
      entityType: "task",
      entityId: task._id,
      action: "UPDATE",
      summary: `Cập nhật công việc [${task.code}] ${task.title}`,
      metadata: {
        code: task.code,
        title: task.title,
        status: task.status,
        progress: task.progress,
      },
    });

    return res.json(enrichTask(task));
  } catch (err) {
    return next(err);
  }
}

// PATCH /api/tasks/reorder — Kéo thả đổi cột / đổi thứ tự Kanban
async function reorderTasks(req, res, next) {
  try {
    const { items = [], movedTaskId } = req.body || {};

    if (!Array.isArray(items) || items.length === 0) {
      return res
        .status(400)
        .json({ message: "Danh sách sắp xếp không hợp lệ" });
    }

    let movedBefore = null;
    if (movedTaskId && mongoose.Types.ObjectId.isValid(String(movedTaskId))) {
      movedBefore = await Task.findOne({
        _id: movedTaskId,
        userId: req.user._id,
      })
        .select("_id code title status progress")
        .lean();
    }

    const ops = [];
    let movedAfterPayload = null;

    for (const item of items) {
      if (
        !item?.id ||
        !mongoose.Types.ObjectId.isValid(String(item.id)) ||
        !Task.STATUSES.includes(item.status)
      ) {
        continue;
      }

      const updateFields = {
        status: item.status,
        order: Number(item.order) || 0,
      };

      if (item.progress !== undefined) {
        updateFields.progress = normalizeProgress(item.progress);
      } else if (item.status === "done") {
        updateFields.progress = 100;
      }

      if (item.isPendingPreviousWeek !== undefined) {
        updateFields.isPendingPreviousWeek = Boolean(
          item.isPendingPreviousWeek,
        );
      } else if (item.status === "pending") {
        updateFields.isPendingPreviousWeek = true;
      } else if (item.status === "done") {
        updateFields.isPendingPreviousWeek = false;
      }

      if (String(item.id) === String(movedTaskId)) {
        movedAfterPayload = updateFields;
      }

      ops.push({
        updateOne: {
          filter: { _id: item.id, userId: req.user._id },
          update: { $set: updateFields },
        },
      });
    }

    if (ops.length > 0) {
      await Task.bulkWrite(ops, { ordered: false });
    }

    if (
      movedBefore &&
      movedAfterPayload &&
      movedBefore.status !== movedAfterPayload.status
    ) {
      await writeActivityLog({
        userId: req.user._id,
        entityType: "task",
        entityId: movedBefore._id,
        action: "UPDATE",
        summary: `Cập nhật công việc [${movedBefore.code}] ${movedBefore.title}`,
        metadata: {
          code: movedBefore.code,
          title: movedBefore.title,
          fromStatus: movedBefore.status,
          toStatus: movedAfterPayload.status,
        },
      });
    }

    return res.json({ updated: ops.length });
  } catch (err) {
    return next(err);
  }
}

// DELETE /api/tasks/:id
async function deleteTask(req, res, next) {
  try {
    const task = await Task.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
    }).lean();

    if (!task) {
      return res.status(404).json({
        code: "TASK_NOT_FOUND",
        message: "Không tìm thấy công việc",
      });
    }

    await writeActivityLog({
      userId: req.user._id,
      entityType: "task",
      entityId: task._id,
      action: "DELETE",
      summary: `Xóa công việc [${task.code}] ${task.title}`,
      metadata: {
        code: task.code,
        title: task.title,
      },
    });

    return res.json({ message: "Đã xóa công việc", id: task._id });
  } catch (err) {
    return next(err);
  }
}

// POST /api/tasks/:id/logs — Ghi thêm 1 dòng log giờ làm
async function addWorkLog(req, res, next) {
  try {
    const date = String(req.body?.date || "").trim();
    const hours = Math.max(0, Number(req.body?.hours) || 0);
    const note = String(req.body?.note || "").trim();

    if (!date || hours <= 0) {
      return res.status(400).json({
        message: "Vui lòng chọn ngày và nhập số giờ lớn hơn 0",
      });
    }

    const task = await Task.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!task) {
      return res.status(404).json({
        code: "TASK_NOT_FOUND",
        message: "Không tìm thấy công việc",
      });
    }

    task.logs.push({ date, hours, note });
    task.logs = sortLogsAsc(task.logs);

    if (task.status === "todo") {
      task.status = "in_progress";
    }

    await task.save();

    await writeActivityLog({
      userId: req.user._id,
      entityType: "work_log",
      entityId: task._id,
      action: "ADD_LOG",
      summary: `Ghi nhận ${hours}h ngày ${date} cho [${task.code}] ${task.title}`,
      metadata: {
        code: task.code,
        title: task.title,
        date,
        hours,
        note,
      },
    });

    const populated = await Task.findById(task._id)
      .populate(PROJECT_POPULATE)
      .lean();

    return res.status(201).json(enrichTask(populated));
  } catch (err) {
    return next(err);
  }
}

// PUT /api/tasks/:id/logs/by-date — Nhập/sửa/xóa nhanh theo ô ngày (Timesheet)
async function upsertWorkLogByDate(req, res, next) {
  try {
    const date = String(req.body?.date || "").trim();
    const hours = Math.max(0, Number(req.body?.hours) || 0);
    const note =
      req.body?.note !== undefined ? String(req.body.note).trim() : undefined;

    if (!date) {
      return res.status(400).json({ message: "Vui lòng chọn ngày" });
    }

    const task = await Task.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!task) {
      return res.status(404).json({
        code: "TASK_NOT_FOUND",
        message: "Không tìm thấy công việc",
      });
    }

    const existing = task.logs.find((item) => item.date === date);
    let action = null;
    let loggedHours = hours;

    if (hours <= 0) {
      if (existing) {
        loggedHours = existing.hours;
        task.logs = task.logs.filter((item) => item.date !== date);
        action = "DELETE_LOG";
      }
    } else if (existing) {
      existing.hours = hours;
      if (note !== undefined) existing.note = note;
      action = "UPDATE_LOG";
    } else {
      task.logs.push({ date, hours, note: note || "" });
      if (task.status === "todo") {
        task.status = "in_progress";
      }
      action = "ADD_LOG";
    }

    task.logs = sortLogsAsc(task.logs);
    await task.save();

    if (action) {
      const summaryMap = {
        ADD_LOG: `Ghi nhận ${loggedHours}h ngày ${date} cho [${task.code}] ${task.title}`,
        UPDATE_LOG: `Cập nhật log ngày ${date} (${loggedHours}h) cho [${task.code}] ${task.title}`,
        DELETE_LOG: `Xóa log ngày ${date} (${loggedHours}h) khỏi [${task.code}] ${task.title}`,
      };

      await writeActivityLog({
        userId: req.user._id,
        entityType: "work_log",
        entityId: task._id,
        action,
        summary: summaryMap[action],
        metadata: {
          code: task.code,
          title: task.title,
          date,
          hours: loggedHours,
          note: note ?? existing?.note ?? "",
        },
      });
    }

    const populated = await Task.findById(task._id)
      .populate(PROJECT_POPULATE)
      .lean();

    return res.json(enrichTask(populated));
  } catch (err) {
    return next(err);
  }
}

// PUT /api/tasks/:id/logs/:logId
async function updateWorkLog(req, res, next) {
  try {
    const task = await Task.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!task) {
      return res.status(404).json({
        code: "TASK_NOT_FOUND",
        message: "Không tìm thấy công việc",
      });
    }

    const logItem = task.logs.id(req.params.logId);
    if (!logItem) {
      return res.status(404).json({
        code: "WORK_LOG_NOT_FOUND",
        message: "Không tìm thấy bản ghi giờ làm",
      });
    }

    if (req.body?.date !== undefined) {
      logItem.date = String(req.body.date).trim();
    }
    if (req.body?.hours !== undefined) {
      logItem.hours = Math.max(0, Number(req.body.hours) || 0);
    }
    if (req.body?.note !== undefined) {
      logItem.note = String(req.body.note).trim();
    }

    const { date, hours, note } = logItem;
    task.logs = sortLogsAsc(task.logs);
    await task.save();

    await writeActivityLog({
      userId: req.user._id,
      entityType: "work_log",
      entityId: task._id,
      action: "UPDATE_LOG",
      summary: `Cập nhật log ngày ${date} (${hours}h) cho [${task.code}] ${task.title}`,
      metadata: {
        code: task.code,
        title: task.title,
        date,
        hours,
        note,
      },
    });

    const populated = await Task.findById(task._id)
      .populate(PROJECT_POPULATE)
      .lean();

    return res.json(enrichTask(populated));
  } catch (err) {
    return next(err);
  }
}

// DELETE /api/tasks/:id/logs/:logId
async function deleteWorkLog(req, res, next) {
  try {
    const task = await Task.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!task) {
      return res.status(404).json({
        code: "TASK_NOT_FOUND",
        message: "Không tìm thấy công việc",
      });
    }

    const logItem = task.logs.id(req.params.logId);
    if (!logItem) {
      return res.status(404).json({
        code: "WORK_LOG_NOT_FOUND",
        message: "Không tìm thấy bản ghi giờ làm",
      });
    }

    const { date, hours, note } = logItem;
    logItem.deleteOne();
    await task.save();

    await writeActivityLog({
      userId: req.user._id,
      entityType: "work_log",
      entityId: task._id,
      action: "DELETE_LOG",
      summary: `Xóa log ngày ${date} (${hours}h) khỏi [${task.code}] ${task.title}`,
      metadata: {
        code: task.code,
        title: task.title,
        date,
        hours,
        note,
      },
    });

    const populated = await Task.findById(task._id)
      .populate(PROJECT_POPULATE)
      .lean();

    return res.json(enrichTask(populated));
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  reorderTasks,
  deleteTask,
  addWorkLog,
  upsertWorkLogByDate,
  updateWorkLog,
  deleteWorkLog,
};
