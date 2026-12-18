const mongoose = require("mongoose");
const { PLATFORMS } = require("./Project");

const DEFAULT_PROCESS_ITEMS = [
  { label: "Phiếu yêu cầu tính năng", status: "Không có" },
  { label: "Viết test case", status: "Không có" },
  { label: "Kiểm tra R&D: Phiếu yêu cầu kiểm tra nội bộ", status: "Không có" },
  { label: "Gửi yêu cầu kiểm tra", status: "Không có" },
  { label: "Theo dõi và fix bugs", status: "Không có" },
  { label: "Bàn giao sản phẩm", status: "Không có" },
  { label: "Tài liệu ISO", status: "Không có" },
];

function createDefaultProcessManagement() {
  return DEFAULT_PROCESS_ITEMS.map((item) => ({ ...item }));
}

const ReportWorkLogSnapshotSubSchema = new mongoose.Schema(
  {
    date: { type: String, required: true, trim: true },
    hours: { type: Number, required: true, default: 0 },
    note: { type: String, default: "", trim: true },
  },
  { _id: false },
);

const ReportTaskSnapshotSubSchema = new mongoose.Schema(
  {
    taskId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Task",
      default: null,
    },
    code: { type: String, default: "N/A", trim: true },
    title: { type: String, required: true, trim: true },
    details: { type: String, default: "", trim: true },
    startDate: { type: String, default: "", trim: true },
    endDate: { type: String, default: "", trim: true },
    logs: { type: [ReportWorkLogSnapshotSubSchema], default: [] },
    totalHours: { type: Number, default: 0 },
    durationText: { type: String, default: "", trim: true },
    progress: { type: Number, default: 0 },
    supportIssue: { type: String, default: "", trim: true },
  },
  { _id: false },
);

const PendingTaskSubSchema = new mongoose.Schema(
  {
    taskId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Task",
      default: null,
    },
    code: { type: String, default: "N/A", trim: true },
    title: { type: String, required: true, trim: true },
    currentStatus: { type: String, default: "", trim: true },
    nextStep: { type: String, default: "", trim: true },
    requiredEndDate: { type: String, default: "", trim: true },
  },
  { _id: false },
);

const ProcessItemSubSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, trim: true },
    status: { type: String, default: "Không có", trim: true },
  },
  { _id: false },
);

const ReportSectionSubSchema = new mongoose.Schema(
  {
    projectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      default: null,
    },

    projectName: { type: String, required: true, trim: true },
    platforms: { type: [{ type: String, enum: PLATFORMS }], default: [] },
    platformOtherText: { type: String, default: "", trim: true },
    version: { type: String, default: "1.0.0.0", trim: true },

    tasks: { type: [ReportTaskSnapshotSubSchema], default: [] },
    pendingTasks: { type: [PendingTaskSubSchema], default: [] },
    nextActions: { type: [String], default: [] },
    processManagement: {
      type: [ProcessItemSubSchema],
      default: createDefaultProcessManagement,
    },
  },
  { _id: false },
);

const ExportLogSubSchema = new mongoose.Schema(
  {
    exportedAt: { type: Date, default: Date.now },
    fileName: { type: String, default: "", trim: true },
    format: { type: String, enum: ["docx"], default: "docx" },
  },
  { _id: false },
);

const WeeklyReportSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    fromDate: { type: String, required: true, trim: true },
    toDate: { type: String, required: true, trim: true },

    reportDate: { type: String, required: true, trim: true },
    sender: { type: String, required: true, trim: true },
    recipient: { type: String, default: "", trim: true },
    groupName: { type: String, default: "", trim: true },
    cc: { type: String, default: "", trim: true },
    subject: { type: String, default: "Weekly Report", trim: true },
    signatureName: { type: String, default: "", trim: true },

    sections: { type: [ReportSectionSubSchema], default: [] },

    status: {
      type: String,
      enum: ["draft", "exported"],
      default: "draft",
    },
    exportLogs: {
      type: [ExportLogSubSchema],
      default: [],
    },
  },
  { timestamps: true },
);

WeeklyReportSchema.index({ userId: 1, fromDate: -1, toDate: -1 });
WeeklyReportSchema.index({ userId: 1, createdAt: -1 });

const WeeklyReport = mongoose.model("WeeklyReport", WeeklyReportSchema);
WeeklyReport.DEFAULT_PROCESS_ITEMS = DEFAULT_PROCESS_ITEMS;
WeeklyReport.createDefaultProcessManagement = createDefaultProcessManagement;

module.exports = WeeklyReport;
