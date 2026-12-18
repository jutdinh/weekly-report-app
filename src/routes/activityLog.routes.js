const express = require("express");
const activityLogController = require("../controllers/activityLog.controller");
const { requireAuth } = require("../middlewares/auth.middleware");

const router = express.Router();

router.use(requireAuth);
router.get("/", activityLogController.getActivityLogs);

module.exports = router;
