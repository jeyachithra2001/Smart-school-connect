const express = require("express");
const router = express.Router();
const {
    getStudentMessages,
    markMessageAsRead, 
    sendClassMessage, getParentMessages, sendParentReply, markParentMessageAsRead, getTeacherMessages, markTeacherMessageAsRead
} = require("../controllers/messageController");
const verifyToken = require("../middleware/authMiddleware")

// STUDENT MESSAGES
router.get("/", verifyToken, getStudentMessages);

// STUDENT MARK MESSAGE AS READ
router.patch("/:messageId/read", verifyToken, markMessageAsRead);

// TEACHER SEND MESSAGE TO CLASS PARENTS
router.post("/teacher/class", verifyToken, sendClassMessage);

router.get("/teacher", verifyToken, getTeacherMessages)

router.patch("/teacher/:messageId/read", verifyToken, markTeacherMessageAsRead)

// PARENT MESSAGES
router.get("/parent", verifyToken, getParentMessages);

router.patch( "/parent/:messageId/read", verifyToken, markParentMessageAsRead);

router.post( "/parent/:messageId/reply", verifyToken, sendParentReply);

module.exports = router;