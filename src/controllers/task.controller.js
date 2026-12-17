const Task = require("../models/Task");

const ALLOWED_FIELDS = [
  "projectName",
  "platform",
  "platformOtherText",
  "version",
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

function pickTaskPayload(body = {}) {
  const data = {};
  for (const field of ALLOWED_FIELDS) {
    if (body[field] !== undefined) {
      data[field] = body[field];
    }
  }

  // Sắp xếp logs tăng dần theo ngày để hiển thị & xuất Word luôn đúng thứ tự
  if (Array.isArray(data.logs)) {
    data.logs = [...data.logs].sort((a, b) =>
      String(a.date || "").localeCompare(String(b.date || "")),
    );
  }

  // Nếu không chọn nền tảng Other thì xóa text phụ
  if (data.platform && data.platform !== "Other") {
    data.platformOtherText = "";
  }

  // Nếu tắt Pending thì xóa các trường pending đi kèm
  if (data.isPendingPreviousWeek === false) {
    data.pendingStatus = "";
    data.nextStep = "";
    data.requiredEndDate = "";
  }

  return data;
}

async function getTasks(req, res, next) {
  try {
    const { fromDate, toDate, projectName, platform, pending, search } =
      req.query;

    const filter = { userId: req.user._id };

    if (fromDate || toDate) {
      const dateCond = {};
      if (fromDate) dateCond.$gte = String(fromDate);
      if (toDate) dateCond.$lte = String(toDate);
      filter.logs = { $elemMatch: { date: dateCond } };
    }

    if (projectName) {
      filter.projectName = String(projectName).trim();
    }

    if (platform) {
      filter.platform = String(platform);
    }

    if (pending === "true") {
      filter.isPendingPreviousWeek = true;
    } else if (pending === "false") {
      filter.isPendingPreviousWeek = false;
    }

    if (search && String(search).trim()) {
      const keyword = String(search)
        .trim()
        .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const regex = new RegExp(keyword, "i");
      filter.$or = [
        { title: regex },
        { code: regex },
        { projectName: regex },
        { details: regex },
      ];
    }

    const tasks = await Task.find(filter)
      .sort({ updatedAt: -1, createdAt: -1 })
      .lean();

    return res.json(tasks);
  } catch (err) {
    return next(err);
  }
}

async function getProjectSuggestions(req, res, next) {
  try {
    const projects = await Task.aggregate([
      { $match: { userId: req.user._id } },
      { $sort: { updatedAt: -1 } },
      {
        $group: {
          _id: { projectName: "$projectName", version: "$version" },
          projectName: { $first: "$projectName" },
          platform: { $first: "$platform" },
          platformOtherText: { $first: "$platformOtherText" },
          version: { $first: "$version" },
          lastUsedAt: { $first: "$updatedAt" },
        },
      },
      { $sort: { lastUsedAt: -1 } },
      { $project: { _id: 0 } },
    ]);

    return res.json(projects);
  } catch (err) {
    return next(err);
  }
}

async function getTaskById(req, res, next) {
  try {
    const task = await Task.findOne({
      _id: req.params.id,
      userId: req.user._id,
    }).lean();

    if (!task) {
      return res.status(404).json({ message: "Không tìm thấy công việc" });
    }

    return res.json(task);
  } catch (err) {
    return next(err);
  }
}

async function createTask(req, res, next) {
  try {
    const payload = pickTaskPayload(req.body);
    const task = await Task.create({
      ...payload,
      userId: req.user._id,
    });

    return res.status(201).json(task);
  } catch (err) {
    return next(err);
  }
}

async function updateTask(req, res, next) {
  try {
    const payload = pickTaskPayload(req.body);

    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      { $set: payload },
      { new: true, runValidators: true },
    );

    if (!task) {
      return res.status(404).json({ message: "Không tìm thấy công việc" });
    }

    return res.json(task);
  } catch (err) {
    return next(err);
  }
}

async function deleteTask(req, res, next) {
  try {
    const task = await Task.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!task) {
      return res.status(404).json({ message: "Không tìm thấy công việc" });
    }

    return res.json({ message: "Đã xóa công việc", id: task._id });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getTasks,
  getProjectSuggestions,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
};
