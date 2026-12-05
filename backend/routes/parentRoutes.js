const express = require("express"); 
const router = express.Router();
const verifyToken = require("../middleware/authMiddleware")
const {getParentDashboard} = require("../controllers/parentDashboardController");
const { getParentHomework, createParentSubtask} = require("../controllers/parentHomeworkController");
const {sendProgressReport, getParentProgressReports} = require("../controllers/progressReportController");
const {linkChild ,getMyChildren} = require("../controllers/parentController")

// Parent Dashboard
router.get("/dashboard", verifyToken, getParentDashboard);

// Parent Homework
router.get("/homework", verifyToken, getParentHomework);
router.post("/homework/:teacherTaskId/subtasks", verifyToken, createParentSubtask);

// Parent Progress Reports
router.post( "/progress-reports", verifyToken, sendProgressReport);
router.get( "/progress-reports", verifyToken, getParentProgressReports);

//Link Child
router.post("/link-child", verifyToken, linkChild)

router.get("/my-children",verifyToken, getMyChildren)

module.exports = router;