const ProgressReport = require("../models/ProgressReport"); 
const User = require("../models/User");
const Class = require("../models/Class");
const Notification = require("../models/Notification")

// Find logged-in parent
const findParent = async (uid) => {
    return await User.findOne({
        firebaseUid: uid,
        role: "parent",
        isActive: true
    });
};

// Get teacher for selected child
const findChildTeacher = async (studentId) => {
    const student = await User.findOne({
        _id: studentId,
        role: "student",
        isActive: true
    });

    if (!student) {
        throw new Error("Child not found");
    }

    const studentClass = await Class.findOne({
        students: student._id
    }).populate("teacherId", "_id name email");

    if (!studentClass || !studentClass.teacherId) {
        throw new Error("Teacher not found for this child");
    }

    return { student, teacher: studentClass.teacherId };
};

// Send approved progress report
const sendProgressReport = async (req, res) => {
    try {
        const parent = await findParent(req.firebaseUser.uid);

        if (!parent) {
            return res.status(404).json({
                success: false,
                message: "Parent not found"
            });
        }

        const { studentId, originalReport, aiSummary } = req.body;

        if (!studentId || !originalReport?.trim() || !aiSummary?.trim()) {
            return res.status(400).json({
                success: false,
                message: "Please provide all report details"
            });
        }

        // Verify that the selected child belongs to this parent
        const isLinked = parent.linkedStudents.some(
            (id) => id.toString() === studentId
        );

        if (!isLinked) {
            return res.status(403).json({
                success: false,
                message: "You cannot submit a report for this child"
            });
        }

        const { student, teacher } = await findChildTeacher(studentId);

        if (student.parentId?.toString() !== parent._id.toString()) {
            return res.status(403).json({
                success: false,
                message: "Child-parent connection is invalid"
            });
        }

        const report = await ProgressReport.create({
            parentId: parent._id,
            studentId: student._id,
            teacherId: teacher._id,
            originalReport: originalReport.trim(),
            aiSummary: aiSummary.trim(),
            status: "sent"
        });

        await Notification.create({
            receiverId: teacher._id,
            senderId: parent._id,
            reportId: report._id,
            title: "New Student Progress Report",
            message: `${parent.name} sent a progress report for ${student.name}.`
        });

        return res.status(201).json({
            success: true,
            message: "Progress report sent successfully",
            report
        });

    } catch (error) {
        console.error("Send progress report error:", error);

        return res.status(500).json({
            success: false,
            message: error.message || "Unable to send progress report"
        });
    }
}

// Get parent's report history
const getParentProgressReports = async (req, res) => {
    try {
        const parent = await findParent(req.firebaseUser.uid);

        if (!parent) {
            return res.status(404).json({
                success: false,
                message: "Parent not found"
            });
        }

        const reports = await ProgressReport.find({
            parentId: parent._id
        })
            .populate("studentId", "name grade section")
            .populate("teacherId", "name email")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            reports
        });

    } catch (error) {
        console.error("Get progress reports error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch progress reports"
        });
    }
};

module.exports = {
    sendProgressReport,
    getParentProgressReports
};