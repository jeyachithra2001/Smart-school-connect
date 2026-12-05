const User = require("../models/User");
const Class = require("../models/Class");
const Homework = require("../models/Homework");
const Message = require("../models/Message");

// GET TEACHER DASHBOARD
const getTeacherDashboard = async (req, res) => {
    try {
        // FIND LOGGED-IN TEACHER
        const teacher = await User.findOne({
            firebaseUid: req.firebaseUser.uid,
            role: "teacher",
            isActive: true
        });

        if (!teacher) {
            return res.status(404).json({
                success: false,
                message: "Teacher not found"
            });
        }

        // FETCH DASHBOARD DATA
        const [totalClasses, totalHomework, totalMessages, recentHomework] =
            await Promise.all(
                [
                    const express = require("express"); 
                    const router = express.Router();
                    const verifyToken = require("../middleware/authMiddleware")
                    const { getTeacherDashboard } = require("../controllers/teacherDashboardController")
                    
                    router.get("/dashboard", verifyToken, getTeacherDashboard)
                    
                    module.exports = router;

                    Class.countDocuments({
                        teacherId: teacher._id
                    }),

                    Homework.countDocuments({
                        teacherId: teacher._id,
                        type: "teacherTask"
                    }),

                    Message.countDocuments({
                        $or: [
                            { senderId: teacher._id },
                            { receiverId: teacher._id }
                        ]
                    }),

                    Homework.find({
                        teacherId: teacher._id,
                        type: "teacherTask"
                    })
                        .sort({ createdAt: -1 })
                        .limit(5)
                        .select("title subject className createdAt")
                ]);

        // FORMAT RECENT ACTIVITIES
        const activities = recentHomework.map((homework) => ({
            id: homework._id,
            title: `${homework.subject} homework assigned to ${homework.className}`,
            time: homework.createdAt
        }));

        return res.status(200).json({
            success: true,
            teacherName: teacher.name,
            statistics: {
                totalClasses,
                totalHomework,
                totalMessages
            },
            activities
        });

    } catch (error) {
        console.error("Teacher dashboard error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to load teacher dashboard"
        });
    }
};

module.exports = { getTeacherDashboard };