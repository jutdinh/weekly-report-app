const Project = require("../models/Project");
const Task = require("../models/Task");
const { writeActivityLog } = require("../utils/activityLogger");
const { escapeRegex, paginateModel } = require("../utils/pagination");

const ALLOWED_FIELDS = [
  "name",
  "platforms",
  "platformOtherText",
  "version",
  "isArchived",
];

function pickProjectPayload(body = {}) {
  const data = {};
  for (const field of ALLOWED_FIELDS) {
    if (body[field] !== undefined) {
      data[field] = body[field];
    }
  }

  if (Array.isArray(data.platforms)) {
    data.platforms = [...new Set(data.platforms)];
    if (!data.platforms.includes("Other")) {
      data.platformOtherText = "";
    }
  }

  return data;
}

// GET /api/projects?page=1&limit=10&sortBy=updatedAt&sortOrder=desc&archived=false&platform=SaaS&search=...
async function getProjects(req, res, next) {
  try {
    const { archived, platform, search } = req.query;
    const filter = { userId: req.user._id };

    if (archived === "true") filter.isArchived = true;
    else if (archived === "false") filter.isArchived = false;

    if (platform) filter.platforms = String(platform);

    if (search && String(search).trim()) {
      const regex = new RegExp(escapeRegex(search), "i");
      filter.$or = [
        { name: regex },
        { version: regex },
        { platformOtherText: regex },
      ];
    }

    const result = await paginateModel(Project, filter, {
      query: req.query,
      defaultLimit: 10,
      maxLimit: 50,
      allowedSortFields: ["name", "version", "updatedAt", "createdAt"],
      defaultSortBy: "updatedAt",
      defaultSortOrder: "desc",
    });

    return res.json(result);
  } catch (err) {
    return next(err);
  }
}

// GET /api/projects/options — Danh sách gọn nhẹ cho Select ở module Tasks / Reports
async function getProjectOptions(req, res, next) {
  try {
    const includeArchived = req.query.includeArchived === "true";
    const filter = { userId: req.user._id };
    if (!includeArchived) filter.isArchived = false;

    const options = await Project.find(filter)
      .select("_id name version platforms platformOtherText isArchived")
      .sort({ isArchived: 1, name: 1, version: -1 })
      .lean();

    return res.json(options);
  } catch (err) {
    return next(err);
  }
}

// GET /api/projects/:id
async function getProjectById(req, res, next) {
  try {
    const project = await Project.findOne({
      _id: req.params.id,
      userId: req.user._id,
    }).lean();

    if (!project) {
      return res.status(404).json({ message: "Không tìm thấy dự án" });
    }

    return res.json(project);
  } catch (err) {
    return next(err);
  }
}

// POST /api/projects
async function createProject(req, res, next) {
  try {
    const payload = pickProjectPayload(req.body);

    const project = await Project.create({
      ...payload,
      userId: req.user._id,
    });

    await writeActivityLog({
      userId: req.user._id,
      entityType: "project",
      entityId: project._id,
      action: "CREATE",
      summary: `Tạo dự án ${project.name} (v${project.version})`,
      metadata: {
        name: project.name,
        version: project.version,
        platforms: project.platforms,
      },
    });

    return res.status(201).json(project);
  } catch (err) {
    if (err.code === 11000) {
      return res
        .status(409)
        .json({ message: "Dự án với phiên bản này đã tồn tại" });
    }
    return next(err);
  }
}

// PUT /api/projects/:id
async function updateProject(req, res, next) {
  try {
    const payload = pickProjectPayload(req.body);

    const before = await Project.findOne({
      _id: req.params.id,
      userId: req.user._id,
    }).lean();

    if (!before) {
      return res.status(404).json({ message: "Không tìm thấy dự án" });
    }

    const project = await Project.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      { $set: payload },
      { new: true, runValidators: true },
    );

    const action =
      payload.isArchived === true && !before.isArchived
        ? "ARCHIVE"
        : payload.isArchived === false && before.isArchived
          ? "UNARCHIVE"
          : "UPDATE";

    await writeActivityLog({
      userId: req.user._id,
      entityType: "project",
      entityId: project._id,
      action,
      summary:
        action === "ARCHIVE"
          ? `Lưu trữ dự án ${project.name} (v${project.version})`
          : action === "UNARCHIVE"
            ? `Khôi phục dự án ${project.name} (v${project.version})`
            : `Cập nhật dự án ${project.name} (v${project.version})`,
      metadata: {
        before: {
          name: before.name,
          version: before.version,
          platforms: before.platforms,
        },
        after: {
          name: project.name,
          version: project.version,
          platforms: project.platforms,
        },
      },
    });

    return res.json(project);
  } catch (err) {
    if (err.code === 11000) {
      return res
        .status(409)
        .json({ message: "Dự án với phiên bản này đã tồn tại" });
    }
    return next(err);
  }
}

// DELETE /api/projects/:id
async function deleteProject(req, res, next) {
  try {
    const taskCount = await Task.countDocuments({
      projectId: req.params.id,
      userId: req.user._id,
    });

    if (taskCount > 0) {
      return res.status(400).json({
        message: `Dự án đang có ${taskCount} công việc liên kết. Hãy dùng chức năng Lưu trữ thay vì xóa.`,
      });
    }

    const project = await Project.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!project) {
      return res.status(404).json({ message: "Không tìm thấy dự án" });
    }

    await writeActivityLog({
      userId: req.user._id,
      entityType: "project",
      entityId: project._id,
      action: "DELETE",
      summary: `Xóa dự án ${project.name} (v${project.version})`,
      metadata: { name: project.name, version: project.version },
    });

    return res.json({ message: "Đã xóa dự án", id: project._id });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getProjects,
  getProjectOptions,
  getProjectById,
  createProject,
  updateProject,
  deleteProject,
};
