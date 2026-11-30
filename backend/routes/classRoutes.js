const express = require("express");
const router = express.Router();
const verifyToken = require("../middleware/authMiddleware")

const {createClass, getTeacherClasses, assignStudentToClass, getStudentsByClass} = require("../controllers/classController");

router.post("/", verifyToken, createClass);

router.get("/", verifyToken, getTeacherClasses);

router.post("/:classId/students", verifyToken, assignStudentToClass)

router.get("/:classId/students", verifyToken, getStudentsByClass)

module.exports = router;