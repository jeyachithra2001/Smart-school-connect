const User = require("../models/User"); 
const Class = require("../models/Class")
const crypto = require("crypto")

// GENERATE UNIQUE STUDENT LINKING CODE
const generateStudentCode = async () => {
    let studentCode;

    do {
        studentCode = `SSC-${crypto.randomBytes(4).toString("hex").toUpperCase()}`;
    } while (await User.exists({ studentCode }));

    return studentCode;
};

// REGISTER STUDENT, PARENT AND TEACHER
const registeredUser = async (req, res) => {
    try {
        const { name, role, grade, section } = req.body;

        const firebaseUid = req.firebaseUser.uid;
        const email = req.firebaseUser.email;

        // VALIDATION
        if (!name || !name.trim() || !email) {
            return res.status(400).json({
                success: false,
                message: "Name and Email are required"
            });
        }

        const allowedRoles = ["student", "teacher", "parent"];

        if (!allowedRoles.includes(role)) {
            return res.status(400).json({
                success: false,
                message: "Invalid user role"
            });
        }

        // CHECK EXISTING FIREBASE USER
        const existingUser = await User.findOne({ firebaseUid });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "User profile already exists"
            });
        }

        const studentCode = role === "student"
            ? await generateStudentCode()
            : undefined;

        const studentGrade = role === "student" && typeof grade === "string"
            ? grade.trim()
            : "";
        const studentSection = role === "student" && typeof section === "string"
            ? section.trim()
            : "";

        // CREATE USER PROFILE
        const user = await User.create({
            firebaseUid,
            name: name.trim(),
            email: email.toLowerCase(),
            role,
            grade: studentGrade,
            section: studentSection,
            ...(studentCode && { studentCode })
        });

        if (role === "student") {
            await Class.updateMany(
                {
                    className: new RegExp(`^${studentGrade.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i"),
                    section: new RegExp(`^${studentSection.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i")
                },
                {
                    $addToSet: { students: user._id }
                }
            );
        }

        return res.status(201).json({
            success: true,
            message: `${role} registered successfully`,
            user
        });

    } catch (error) {
        console.error("User Registration Error:", error);

        return res.status(500).json({
            success: false,
            message: "Registration failed. Please try again."
        });
    }
};


// GET STUDENT PROFILE
const getStudentProfile = async (req, res) => {
    try {
        const student = await User.findOne({
            firebaseUid: req.firebaseUser.uid,
            role: "student"
        }).select("-__v");

        if (!student) {
            return res.status(404).json({
                success: false,
                message: "Student profile not found"
            });
        }

        return res.status(200).json({
            success: true,
            user: student
        });

    } catch (error) {
        console.error("Get Student Profile Error:", error);

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// VERIFY FIREBASE LOGIN FOR ALL ROLES
const verifyLogin = async (req, res) => {
    try {
        const user = await User.findOne({
            firebaseUid: req.firebaseUser.uid
        }).select("-__v");

        if (!user || !user.isActive) {
            return res.status(403).json({
                success: false,
                message: "User profile not found or inactive"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Login verified successfully",
            user
        });

    } catch (error) {
        console.error("Verify Login Error:", error);

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// GET LOGGED-IN USER PROFILE FOR ANY ROLE
const getLoggedInProfile = async (req, res) => {
    try {
        const user = await User.findOne({
            firebaseUid: req.firebaseUser.uid
        }).select("-__v");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User profile not found"
            });
        }

        return res.status(200).json({
            success: true,
            user
        });

    } catch (error) {
        console.error("Get User Profile Error:", error);

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


module.exports = {
    registeredUser,
    getStudentProfile,
    getLoggedInProfile,
    verifyLogin
};