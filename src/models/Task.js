const mongoose = require("mongoose");

const TASK_STATUSES = ["todo", "in_progress", "pending", "done"];
const DEFAULT_TASK_CODE = "N/A";

const WorkLogSubSchema = new mongoose.Schema({
  date: {
    type: Date,
    required: [true, "Vui lòng chọn ngày làm việc"],
    trim: true,
  }, // YYYY-MM-DD
  hours: {
    type: Number,
    required: [true, "Vui lòng nhập số giờ làm việc"],
    default: 0,
  },
  note: {
    type: String,
    default: "",
    trim: true,
  },
  loggedAt: {
    type: Date,
    default: Date.now,
  },
});

const TaskSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    projectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      required: [true, "Vui lòng chọn dự án"],
      index: true,
    },

    // Kanban & sắp xếp kéo-thả
    status: {
      type: String,
      enum: TASK_STATUSES,
      default: "todo",
      index: true,
    },
    order: {
      type: Number,
      default: 0,
    },

    // Bảng công việc chính (file Word)
    code: {
      type: String,
      default: DEFAULT_TASK_CODE,
      trim: true,
    },
    title: {
      type: String,
      required: [true, "Vui lòng nhập tên công việc"],
      trim: true,
    },
    details: {
      type: String,
      default: "",
      trim: true,
    },
    docLink: {
      type: String,
      default: "",
      trim: true,
    },
    fileName: {
      type: String,
      default: "",
      trim: true,
    },

    // Thời gian, log giờ làm & tiến độ
    startDate: {
      type: Date,
      default: Date.now,
      trim: true,
    },
    endDate: {
      type: Date,
      default: Date.now,
      trim: true,
    },
    logs: {
      type: [WorkLogSubSchema],
      default: [],
    },
    progress: {
      type: Number,
      default: 0,
    },
    supportIssue: {
      type: String,
      default: "",
      trim: true,
    },

    // Pending từ tuần trước
    isPendingPreviousWeek: {
      type: Boolean,
      default: false,
    },
    pendingStatus: {
      type: String,
      default: "",
      trim: true,
    },
    nextStep: {
      type: String,
      default: "",
      trim: true,
    },
    requiredEndDate: {
      type: String,
      default: "",
      trim: true,
    },
  },
  { timestamps: true },
);

TaskSchema.index({ userId: 1, status: 1, order: 1, updatedAt: -1 });
TaskSchema.index({ userId: 1, projectId: 1, updatedAt: -1 });
TaskSchema.index({ userId: 1, "logs.date": -1 });

const Task = mongoose.model("Task", TaskSchema);
Task.STATUSES = TASK_STATUSES;
Task.DEFAULT_CODE = DEFAULT_TASK_CODE;

module.exports = Task;
