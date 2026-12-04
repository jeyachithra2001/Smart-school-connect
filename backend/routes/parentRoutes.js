const express = require("express"); 
const router = express.Router();
const verifyToken = require("../middleware/authMiddleware")
const {getParentDashboard} = require("../controllers/parentDashboardController");
const { getParentHomework, createParentSubtask} = require("../controllers/parentHomeworkController");
const {sendProgressReport, getParentProgressReports} = require("../controllers/progressReportController");

// Parent Dashboard
router.get("/dashboard", verifyToken, getParentDashboard);

// Parent Homework
router.get("/homework", verifyToken, getParentHomework);
router.post("/homework/:teacherTaskId/subtasks", verifyToken, createParentSubtask);

// Parent Progress Reports
router.post( "/progress-reports", verifyToken, sendProgressReport);
router.get( "/progress-reports", verifyToken, getParentProgressReports);

module.exports = router;