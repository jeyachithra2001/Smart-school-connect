const express = require("express"); 
const router = express.Router();
const verifyToken = require("../middleware/authMiddleware")
const {getTeacherProgressReports, markProgressReportReviewed} = require("../controllers/teacherProgressController");

router.get("/", verifyToken, getTeacherProgressReports);

router.patch("/:reportId/review", verifyToken, markProgressReportReviewed);

module.exports = router;