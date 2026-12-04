const express = require("express")
const router = express.Router()
const verifyToken = require("../middleware/authMiddleware")
const {
    getStudentHomework,
    getHomeworkById,
    completedHomework,
    createTeacherHomework,
    getTeacherHomework,
    updateTeacherHomework,
    deleteTeacherHomework 
} = require("../controllers/homeworkController")

// GET ALL OR FILTERED STUDENT HOMEWORK
router.get("/", verifyToken, getStudentHomework)

// TEACHER HOMEWORK ROUTES - keep before /:id
router.post("/teacher", verifyToken, createTeacherHomework)
router.get("/teacher", verifyToken, getTeacherHomework)
router.put("/teacher/:id", verifyToken, updateTeacherHomework)
router.delete("/teacher/:id", verifyToken, deleteTeacherHomework)

// GET INDIVIDUAL STUDENT HOMEWORK
router.get("/:id", verifyToken, getHomeworkById)

// MARK STUDENT HOMEWORK AS COMPLETED
router.patch("/:id/complete", verifyToken, completedHomework)

module.exports = router
