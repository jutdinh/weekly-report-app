const mongoose = require("mongoose");

const ENTITY_TYPES = ["project", "task", "work_log", "weekly_report", "auth"];

const ACTIONS = [
  "CREATE",
  "UPDATE",
  "DELETE",
  "ARCHIVE",
  "UNARCHIVE",
  "ADD_LOG",
  "UPDATE_LOG",
  "DELETE_LOG",
  "EXPORT_DOCX",
];

const ActivityLogSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    entityType: {
      type: String,
      enum: ENTITY_TYPES,
      required: true,
    },
    entityId: {
      type: mongoose.Schema.Types.ObjectId,
      default: null,
      index: true,
    },
    action: {
      type: String,
      enum: ACTIONS,
      required: true,
    },
    summary: {
      type: String,
      required: true,
      trim: true,
    },
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

ActivityLogSchema.index({ userId: 1, createdAt: -1 });
ActivityLogSchema.index({
  userId: 1,
  entityType: 1,
  entityId: 1,
  createdAt: -1,
});

const ActivityLog = mongoose.model("ActivityLog", ActivityLogSchema);
ActivityLog.ENTITY_TYPES = ENTITY_TYPES;
ActivityLog.ACTIONS = ACTIONS;

module.exports = ActivityLog;
