const User = require("../models/User");
const Homework = require("../models/Homework");
const Message = require("../models/Message");
const Class = require("../models/Class");

const getParentDashboard = async (req, res) => {
    try {
        // 1. Find logged-in parent
        const parent = await User.findOne({
            firebaseUid: req.firebaseUser.uid,
            role: "parent",
            isActive: true
        });

        if (!parent) {
            return res.status(404).json({
                success: false,
                message: "Parent not found"
            });
        }

        // 2. Find linked children
        const children = await User.find({
            _id: { $in: parent.linkedStudents },
            parentId: parent._id,
            role: "student",
            isActive: true
        }).select("name email grade section profileImg");

        const studentIds = children.map(child => child._id);

        // 3. Get children's subtasks
        const homework = await Homework.find({
            studentId: { $in: studentIds },
            type: "parentSubtask"
        })
            .populate("studentId", "name")
            .sort({ createdAt: -1 });

        const completedTasks = homework.filter(
            task => task.status === "completed"
        ).length;

        const pendingTasks = homework.filter(
            task => task.status === "pending"
        ).length;

        // 4. Get unread parent messages
        const unreadMessages = await Message.countDocuments({
            receiverId: parent._id,
            isRead: false
        });

        // 5. Get class and teacher information
        const classes = await Class.find({
            students: { $in: studentIds }
        }).populate("teacherId", "name email");

        const childDetails = children.map(child => {
            const childClass = classes.find(item =>
                item.students.some(
                    studentId =>
                        studentId.toString() === child._id.toString()
                )
            );

            return {
                _id: child._id,
                name: child.name,
                grade: child.grade,
                section: child.section,
                profileImg: child.profileImg,
                teacher: childClass?.teacherId || null
            };
        });

        // 6. Recent homework
        const recentHomework = homework.slice(0, 5);

        return res.status(200).json({
            success: true,
            dashboard: {
                totalChildren: children.length,
                completedTasks,
                pendingTasks,
                unreadMessages,
                children: childDetails,
                recentHomework
            }
        });

    } catch (error) {
        console.error("Parent dashboard error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to load parent dashboard"
        });
    }
};

module.exports = {
    getParentDashboard
};