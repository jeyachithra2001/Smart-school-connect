const express = require("express");
const router = express.Router();

const verifyToken = require("../middleware/authMiddleware");

const {
    generateTeacherMessage
} = require("../controllers/teacherAIController");

router.post(
    "/generate-message",
    verifyToken,
    generateTeacherMessage
);

module.exports = router;