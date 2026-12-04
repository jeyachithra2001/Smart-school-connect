const express = require("express"); 
const router = express.Router();
const verifyToken = require("../middleware/authMiddleware")
const { getTeacherDashboard } = require("../controllers/teacherDashboardController")

router.get("/dashboard", verifyToken, getTeacherDashboard)

module.exports = router;