const User = require("../models/User");
const Homework = require("../models/Homework");
const Class = require("../models/Class");

// Get teacher homework assigned to the parent's children
const getParentHomework = async (req, res) => {
    try {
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

        const children = await User.find({
            _id: { $in: parent.linkedStudents },
            parentId: parent._id,
            role: "student",
            isActive: true
        }).select("name grade section");

        const studentIds = children.map(child => child._id);

        const classes = await Class.find({
            students: { $in: studentIds }
        }).select("className section students");

        const classIds = classes.map(item => item._id);

        const homework = await Homework.find({
            classId: { $in: classIds },
            type: "teacherTask"
        })
            .populate("teacherId", "name")
            .populate("classId", "className section")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            children,
            homework
        });

    } catch (error) {
        console.error("Parent homework error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to load homework"
        });
    }
};


// Create a child subtask from teacher's original homework
const createParentSubtask = async (req, res) => {
    try {
        const { studentId, title, description, subject, dueDate } = req.body;
        const { teacherTaskId } = req.params;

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

        if (!studentId || !title?.trim() || !subject?.trim()) {
            return res.status(400).json({
                success: false,
                message: "Student, title and subject are required"
            });
        }

        // Confirm this child is linked to the logged-in parent
        const child = await User.findOne({
            _id: studentId,
            parentId: parent._id,
            role: "student",
            isActive: true
        });

        if (!child || !parent.linkedStudents.some(
            id => id.toString() === child._id.toString()
        )) {
            return res.status(403).json({
                success: false,
                message: "You cannot assign homework to this student"
            });
        }

        // Find the original teacher homework
        const teacherTask = await Homework.findOne({
            _id: teacherTaskId,
            type: "teacherTask"
        });

        if (!teacherTask) {
            return res.status(404).json({
                success: false,
                message: "Teacher homework not found"
            });
        }

        // Confirm the child belongs to the assigned class
        const classExists = await Class.findOne({
            _id: teacherTask.classId,
            students: child._id
        });

        if (!classExists) {
            return res.status(403).json({
                success: false,
                message: "This homework is not assigned to your child"
            });
        }

        const subtask = await Homework.create({
            title: title.trim(),
            description: description || "",
            subject: subject.trim(),
            className: teacherTask.className,
            teacherId: teacherTask.teacherId,
            parentId: parent._id,
            studentId: child._id,
            parentTaskId: teacherTask._id,
            type: "parentSubtask",
            status: "pending",
            dueDate: dueDate || null
        });

        return res.status(201).json({
            success: true,
            message: "Subtask assigned to child successfully",
            subtask
        });

    } catch (error) {
        console.error("Create subtask error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to create subtask"
        });
    }
};

module.exports = {
    getParentHomework,
    createParentSubtask
};