const express = require("express");
const router = express.Router();
const verifyToken = require("../middleware/authMiddleware")
const {
  getTeacherNotifications,
  markNotificationAsRead
} = require("../controllers/notificationController");

router.get(
  "/teacher",
  verifyToken,
  getTeacherNotifications
);

router.patch(
  "/teacher/:notificationId/read",
  verifyToken,
  markNotificationAsRead
);

module.exports = router;