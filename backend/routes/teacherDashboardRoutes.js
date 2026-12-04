const express = require("express"); 
const router = express.Router();
const verifyToken = require("../middleware/authMiddleware")
const { getTeacherDashboard } = require("../controllers/teacherProgressController")

router.get("/dashboard", verifyToken, getTeacherDashboard)

module.exports = router;