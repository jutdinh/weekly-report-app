const mongoose = require("mongoose");

const WorkLogSubSchema = new mongoose.Schema(
  {
    date: { type: String, required: [true, "Vui lòng chọn ngày"], trim: true }, // YYYY-MM-DD
    hours: {
      type: Number,
      required: [true, "Vui lòng nhập số giờ"],
      default: 0,
    },
  },
  { _id: false },
);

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

    code: { type: String, default: "N/A", trim: true },
    title: {
      type: String,
      required: [true, "Vui lòng nhập tên công việc"],
      trim: true,
    },
    details: { type: String, default: "", trim: true },
    startDate: { type: String, default: "", trim: true },
    endDate: { type: String, default: "", trim: true },
    logs: { type: [WorkLogSubSchema], default: [] },
    progress: { type: Number, default: 0 },
    supportIssue: { type: String, default: "", trim: true },

    pendingStatus: { type: String, default: "", trim: true },
    nextStep: { type: String, default: "", trim: true },
    requiredEndDate: { type: String, default: "", trim: true },
  },
  { timestamps: true },
);

TaskSchema.index({ userId: 1, "logs.date": 1 });
TaskSchema.index({ userId: 1, projectId: 1, updatedAt: -1 });

module.exports = mongoose.model("Task", TaskSchema);
