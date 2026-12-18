const express = require("express");
const taskController = require("../controllers/task.controller");
const { requireAuth } = require("../middlewares/auth.middleware");

const router = express.Router();

router.use(requireAuth);

router.get("/", taskController.getTasks);
router.patch("/reorder", taskController.reorderTasks);
router.get("/:id", taskController.getTaskById);
router.post("/", taskController.createTask);
router.put("/:id", taskController.updateTask);
router.delete("/:id", taskController.deleteTask);

router.post("/:id/logs", taskController.addWorkLog);
router.put("/:id/logs/by-date", taskController.upsertWorkLogByDate);
router.put("/:id/logs/:logId", taskController.updateWorkLog);
router.delete("/:id/logs/:logId", taskController.deleteWorkLog);

module.exports = router;
