const User = require("../models/User");

// LINK CHILD TO PARENT
const linkChild = async (req, res) => {
    try {
        const { studentCode } = req.body;

        // VALIDATION
        if (typeof studentCode !== "string" || !studentCode.trim()) {
            return res.status(400).json({
                success: false,
                message: "Student Linking Code is required"
            });
        }

        // GET LOGGED-IN PARENT
        const parent = await User.findOne({
            firebaseUid: req.firebaseUser.uid,
            role: "parent"
        });

        if (!parent) {
            return res.status(403).json({
                success: false,
                message: "Only parents can link students"
            });
        }

        // FIND STUDENT
        const student = await User.findOne({
            studentCode: studentCode.trim().toUpperCase(),
            role: "student"
        });

        if (!student) {
            return res.status(404).json({
                success: false,
                message: "Invalid Student Linking Code"
            });
        }

        // CHECK ALREADY LINKED
        if (student.parentId) {
            return res.status(400).json({
                success: false,
                message: "Student is already linked to a parent"
            });
        }

        // CONNECT STUDENT WITH PARENT
        // Conditional update prevents two parents linking the same student simultaneously.
        const updatedStudent = await User.findOneAndUpdate(
            {
                _id: student._id,
                parentId: null
            },
            {
                $set: { parentId: parent._id }
            },
            { new: true }
        );

        if (!updatedStudent) {
            return res.status(400).json({
                success: false,
                message: "Student is already linked to a parent"
            });
        }

        // UPDATE PARENT
        try {
            const updatedParent = await User.findByIdAndUpdate(
                parent._id,
                {
                    $addToSet: {
                        linkedStudents: student._id
                    }
                },
                { new: true }
            );

            if (!updatedParent) {
                throw new Error("Parent account not found during linking");
            }
        } catch (error) {
            // ROLLBACK STUDENT LINK IF PARENT UPDATE FAILS
            await User.findOneAndUpdate(
                {
                    _id: student._id,
                    parentId: parent._id
                },
                {
                    $set: { parentId: null }
                }
            );

            throw error;
        }

        return res.status(200).json({
            success: true,
            message: "Child linked successfully",
            student: {
                _id: updatedStudent._id,
                name: updatedStudent.name,
                grade: updatedStudent.grade,
                section: updatedStudent.section
            }
        });

    } catch (error) {
        console.error("Link Child Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to link child"
        });
    }
};


// GET LINKED CHILDREN
const getMyChildren = async (req, res) => {
    try {
        const parent = await User.findOne({
            firebaseUid: req.firebaseUser.uid,
            role: "parent"
        }).populate(
            "linkedStudents",
            "name email grade section studentCode"
        );

        if (!parent) {
            return res.status(403).json({
                success: false,
                message: "Parent account not found"
            });
        }

        return res.status(200).json({
            success: true,
            children: parent.linkedStudents
        });

    } catch (error) {
        console.error("Get Children Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch children"
        });
    }
};

module.exports = {
    linkChild,
    getMyChildren
};