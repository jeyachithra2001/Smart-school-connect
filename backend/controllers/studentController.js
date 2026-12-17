const User = require("../models/User")
const Homework = require("../models/Homework")
const Message = require("../models/Message")
const Attendance = require("../models/attendance")

//GET STUDENT DASHBOARD
const getStudentDashboard = async (req, res) => {
    try {
        //1. FIND LOGGED IN STUDENT
        const student = await User.findOne({ firebaseUid: req.firebaseUser.uid, role: "student" }).select("-__v")

        if (!student || !student.isActive) {
            return res.status(404).json({ success: false, message: "Student not found" })
        }

        //2. STUDENT'S SUBTSKS
        const taskFilter = { studentId: student._id, type: "parentSubtask" }

        //3. TODAY'S DATE RANGE
        const startOfDay = new Date()
        startOfDay.setHours(0, 0, 0, 0)

        const endOfDay = new Date(startOfDay)
        endOfDay.setDate(endOfDay.getDate() + 1)

        //4. COUNT TASKS AND FETCH DASHBOARD DATA
        const [totalTasks, pendingTasks, completedTasks, dueToday,
            unreadMessages, upcomingTasks, recentMessages, presentDays, totalDays] = await Promise.all([
                //TOTAL ASSIGNED TASKS
                Homework.countDocuments(taskFilter),

                //PENDING TASKS
                Homework.countDocuments({ ...taskFilter, status: "pending" }),

                //COMPLETED TASKS
                Homework.countDocuments({ ...taskFilter, status: "completed" }),

                //TASKS DUE TODAY
                Homework.countDocuments({ ...taskFilter, status: "pending", dueDate: { $gte: startOfDay, $lt: endOfDay } }),

                //UNREAD MESSAGES
                Message.countDocuments({ receiverId: student._id, isRead: false }),

                //UPCOMING HOMEWORK
                Homework.find({ ...taskFilter, status: "pending", dueDate: { $gte: startOfDay } })
                    .sort({ dueDate: 1 }).limit(5).select("title description dueDate status"),

                //RECENT MESSAGES
                Message.find({ receiverId: student._id }).populate("senderId", "name role")
                    .sort({ createdAt: -1 }).limit(5).select("title content isRead createdAt senderId"),

                //PRESENT DAYS
                Attendance.countDocuments({ studentId: student._id, status: "present" }),

                //TOTAL RECORDED SCHOOL DAYS
                Attendance.countDocuments({ studentId: student._id })

            ])

        //5. CALCULATED ATTENDANCE PERCENTAGE
        const attendancePercentage = totalDays === 0 ? 0 : Math.round((presentDays / totalDays) * 100)

        //6. SEND DASHBOARD RESPONSE
        res.status(200).json({
            success: true, message: "Student dashboard fetched successfully",
            student: {
                id: student._id,
                name: student.name,
                email: student.email,
                grade: student.grade,
                studentCode: student.studentCode
            },
            statistics: {
                totalTasks,
                openTasks: pendingTasks,
                pendingTasks,
                completedTasks,
                dueToday,
                unreadMessages,
                attendancePercentage
            },
            upcomingTasks, recentMessages
        })
    } catch (error) {
        console.error("Dashboard Error: ", error)
        res.status(500).json({ success: false, message: "Failed to fetch student dashboard", error: error.message })
    }
}

module.exports = { getStudentDashboard }