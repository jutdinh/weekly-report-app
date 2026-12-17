const mongoose = require("mongoose");

const PLATFORMS = ["SaaS", "Desktop app", "Mobile", "R-Link", "Other"];

const ProjectSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: [true, "Vui lòng nhập tên dự án"],
      trim: true,
    },
    platforms: {
      type: [{ type: String, enum: PLATFORMS }],
      default: [],
    },
    platformOtherText: {
      type: String,
      default: "",
      trim: true,
    },
    version: {
      type: String,
      required: [true, "Vui lòng nhập phiên bản"],
      default: "1.0.0.0",
      trim: true,
    },
    isArchived: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true },
);

ProjectSchema.index({ userId: 1, name: 1, version: 1 }, { unique: true });
ProjectSchema.index({ userId: 1, isArchived: 1, updatedAt: -1 });

const Project = mongoose.model("Project", ProjectSchema);
Project.PLATFORMS = PLATFORMS;

module.exports = Project;
