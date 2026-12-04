const User = require("../models/User"); 
const Notification = require("../models/Notification");

// GET TEACHER NOTIFICATIONS
const getTeacherNotifications = async (req, res) => {
  try {
    const teacher = await User.findOne({
      firebaseUid: req.firebaseUser.uid,
      role: "teacher",
      isActive: true
    });

    if (!teacher) {
      return res.status(403).json({
        success: false,
        message: "Teacher not found"
      });
    }

    const notifications = await Notification.find({
      receiverId: teacher._id
    })
      .populate("senderId", "name")
      .populate("reportId", "studentId status")
      .sort({ createdAt: -1 });

    const unreadCount = await Notification.countDocuments({
      receiverId: teacher._id,
      isRead: false
    });

    return res.status(200).json({
      success: true,
      notifications,
      unreadCount
    });

  } catch (error) {
    console.error("Get notifications error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch notifications"
    });
  }
};


// MARK NOTIFICATION AS READ
const markNotificationAsRead = async (req, res) => {
  try {
    const teacher = await User.findOne({
      firebaseUid: req.firebaseUser.uid,
      role: "teacher",
      isActive: true
    });

    if (!teacher) {
      return res.status(403).json({
        success: false,
        message: "Teacher not found"
      });
    }

    const notification = await Notification.findOneAndUpdate(
      {
        _id: req.params.notificationId,
        receiverId: teacher._id
      },
      { isRead: true },
      { new: true }
    );

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: "Notification not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Notification marked as read",
      notification
    });

  } catch (error) {
    console.error("Mark notification read error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update notification"
    });
  }
};


module.exports = {
  getTeacherNotifications,
  markNotificationAsRead
};