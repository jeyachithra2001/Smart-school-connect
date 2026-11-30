const User = require("../models/User");
const Class = require("../models/Class");
const mongoose = require("mongoose")

// CREATE CLASS
const createClass = async (req, res) => {
    try {
        const firebaseUser = req.firebaseUser;

        // Find logged-in teacher
        const teacher = await User.findOne({
            firebaseUid: firebaseUser.uid,
            role: "teacher",
            isActive: true
        });

        if (!teacher) {
            return res.status(404).json({
                success: false,
                message: "Teacher not found"
            });
        }

        const { className, section } = req.body;

        // Validate input
        if (!className || !className.trim()) {
            return res.status(400).json({
                success: false,
                message: "Class name is required"
            });
        }

        const selectedSection = section?.trim() || "A";

        // Check duplicate class
        const existingClass = await Class.findOne({
            teacherId: teacher._id,
            className: className.trim(),
            section: selectedSection
        });

        if (existingClass) {
            return res.status(400).json({
                success: false,
                message: "This class already exists"
            });
        }

        // Create new class
        const newClass = await Class.create({
            className: className.trim(),
            section: selectedSection,
            teacherId: teacher._id
        });

        res.status(201).json({
            success: true,
            message: "Class created successfully",
            class: newClass
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to create class",
            error: error.message
        });
    }
};


// GET TEACHER CLASSES
const getTeacherClasses = async (req, res) => {
    try {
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

        const classes = await Class.find({
            teacherId: teacher._id
        })
            .populate("students", "name email")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: classes.length,
            classes
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch classes",
            error: error.message
        });
    }
};

//TASK ASSIGN
const assignStudentToClass = async (req, res) => {
    try {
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

        const { classId } = req.params;
        const { studentId } = req.body;

        if (!mongoose.Types.ObjectId.isValid(classId) ||
            !mongoose.Types.ObjectId.isValid(studentId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid class or student ID"
            });
        }

        // Find class belonging to this teacher
        const selectedClass = await Class.findOne({
            _id: classId,
            teacherId: teacher._id
        });

        if (!selectedClass) {
            return res.status(404).json({
                success: false,
                message: "Class not found"
            });
        }

        // Find student
        const student = await User.findOne({
            _id: studentId,
            role: "student",
            isActive: true
        });

        if (!student) {
            return res.status(404).json({
                success: false,
                message: "Student not found"
            });
        }

        // Prevent duplicate assignment
        if (selectedClass.students.some(
            id => id.toString() === student._id.toString()
        )) {
            return res.status(400).json({
                success: false,
                message: "Student already assigned to this class"
            });
        }

        // Update Class
        selectedClass.students.push(student._id);
        await selectedClass.save();

        // Update Student
        student.grade = selectedClass.className;
        student.section = selectedClass.section;
        await student.save();

        res.status(200).json({
            success: true,
            message: "Student assigned successfully",
            student
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to assign student",
            error: error.message
        });
    }
};

// GET STUDENTS BY CLASS
const getStudentsByClass = async (req, res) => {
    try {
        // Find logged-in teacher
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

        const { classId } = req.params;

        // Find class and verify ownership
        const selectedClass = await Class.findOne({
            _id: classId,
            teacherId: teacher._id
        }).populate("students", "name email grade section");

        if (!selectedClass) {
            return res.status(404).json({
                success: false,
                message: "Class not found"
            });
        }

        res.status(200).json({
            success: true,
            count: selectedClass.students.length,
            class: selectedClass.className,
            section: selectedClass.section,
            students: selectedClass.students
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch students",
            error: error.message
        });
    }
};

module.exports = {createClass, getTeacherClasses, assignStudentToClass, getStudentsByClass};