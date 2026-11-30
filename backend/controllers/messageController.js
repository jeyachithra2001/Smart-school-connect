const mongoose = require("mongoose");
const User = require("../models/User");
const Class = require("../models/Class");
const Message = require("../models/Message");

// 1. GET STUDENT MESSAGES

const getStudentMessages = async (req, res) => {
    try {
        const student = await User.findOne({
            firebaseUid: req.firebaseUser.uid,
            role: "student",
            isActive: true
        });

        if (!student) {
            return res.status(404).json({
                success: false,
                message: "Student not found"
            });
        }

        const messages = await Message.find({
            receiverId: student._id
        })
            .populate("senderId", "name email role")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: messages.length,
            messages
        });

    } catch (error) {
        console.error("Get student messages error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch messages"
        });
    }
};

// 2. MARK STUDENT MESSAGE AS READ

const markMessageAsRead = async (req, res) => {
    try {
        const student = await User.findOne({
            firebaseUid: req.firebaseUser.uid,
            role: "student",
            isActive: true
        });

        if (!student) {
            return res.status(404).json({
                success: false,
                message: "Student not found"
            });
        }

        const { messageId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(messageId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid message ID"
            });
        }

        const message = await Message.findOneAndUpdate(
            {
                _id: messageId,
                receiverId: student._id
            },
            { isRead: true },
            { new: true }
        );

        if (!message) {
            return res.status(404).json({
                success: false,
                message: "Message not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Message marked as read",
            data: message
        });

    } catch (error) {
        console.error("Mark student message as read error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to update message"
        });
    }
};

// 3. TEACHER SEND MESSAGE TO CLASS PARENTS

const sendClassMessage = async (req, res) => {
    try {
        const { classId, title, content } = req.body;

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

        if (
            !classId ||
            !mongoose.Types.ObjectId.isValid(classId) ||
            !title?.trim() ||
            !content?.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide class, title and message"
            });
        }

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

        const students = await User.find({
            _id: { $in: selectedClass.students },
            role: "student",
            isActive: true
        }).select("_id parentId");

        if (students.length === 0) {
            return res.status(400).json({
                success: false,
                message: "No students found in this class"
            });
        }

        const studentIds = students.map(student => student._id);

        const parentIds = students
            .map(student => student.parentId)
            .filter(Boolean);

        const parents = await User.find({
            role: "parent",
            isActive: true,
            _id: { $in: parentIds },
            linkedStudents: { $in: studentIds }
        }).select("_id linkedStudents");

        const validParentIds = new Set();

        parents.forEach(parent => {
            students.forEach(student => {
                const linkedFromStudent =
                    student.parentId?.toString() === parent._id.toString();

                const linkedFromParent = parent.linkedStudents.some(
                    id => id.toString() === student._id.toString()
                );

                if (linkedFromStudent && linkedFromParent) {
                    validParentIds.add(parent._id.toString());
                }
            });
        });

        const uniqueParentIds = [...validParentIds];

        if (uniqueParentIds.length === 0) {
            return res.status(400).json({
                success: false,
                message: "No linked parents found for this class"
            });
        }

        const messages = uniqueParentIds.map(parentId => ({
            senderId: teacher._id,
            receiverId: parentId,
            classId: selectedClass._id,
            title: title.trim(),
            content: content.trim(),
            isRead: false
        }));

        await Message.insertMany(messages);

        return res.status(201).json({
            success: true,
            count: messages.length,
            message: "Message sent to class parents successfully"
        });

    } catch (error) {
        console.error("Send class message error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to send message"
        });
    }
};

// 4. GET PARENT MESSAGES

const getParentMessages = async (req, res) => {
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

        const messages = await Message.find({
            receiverId: parent._id
        })
            .populate("senderId", "name email role")
            .populate("classId", "className section")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: messages.length,
            messages
        });

    } catch (error) {
        console.error("Get parent messages error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch parent messages"
        });
    }
};

// 5. MARK PARENT MESSAGE AS READ

const markParentMessageAsRead = async (req, res) => {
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

        const { messageId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(messageId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid message ID"
            });
        }

        const message = await Message.findOneAndUpdate(
            {
                _id: messageId,
                receiverId: parent._id
            },
            { isRead: true },
            { new: true }
        );

        if (!message) {
            return res.status(404).json({
                success: false,
                message: "Message not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Message marked as read",
            data: message
        });

    } catch (error) {
        console.error("Mark parent message as read error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to update message"
        });
    }
};

// 6. PARENT REPLY TO TEACHER

const sendParentReply = async (req, res) => {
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

        const { messageId } = req.params;
        const { content } = req.body;

        if (
            !messageId ||
            !mongoose.Types.ObjectId.isValid(messageId) ||
            !content?.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Valid message ID and reply content are required"
            });
        }

        // Find original message received by this parent
        const originalMessage = await Message.findOne({
            _id: messageId,
            receiverId: parent._id
        });

        if (!originalMessage) {
            return res.status(404).json({
                success: false,
                message: "Original message not found"
            });
        }

        // Only reply to a teacher's message
        const teacher = await User.findOne({
            _id: originalMessage.senderId,
            role: "teacher",
            isActive: true
        });

        if (!teacher) {
            return res.status(400).json({
                success: false,
                message: "This message cannot be replied to"
            });
        }

        const reply = await Message.create({
            senderId: parent._id,
            receiverId: teacher._id,
            classId: originalMessage.classId,
            title: `Re: ${originalMessage.title}`,
            content: content.trim(),
            isRead: false
        });

        return res.status(201).json({
            success: true,
            message: "Reply sent successfully",
            data: reply
        });

    } catch (error) {
        console.error("Parent reply error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to send reply"
        });
    }
};

// 7. GET TEACHER MESSAGES (PARENT REPLIES)

const getTeacherMessages = async (req, res) => {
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

        // Get messages received by this teacher
        const allMessages = await Message.find({
            receiverId: teacher._id
        })
            .populate("senderId", "name email role")
            .populate("classId", "className section")
            .sort({ createdAt: -1 });

        // Show only replies sent by parents
        const parentReplies = allMessages.filter(
            message => message.senderId?.role === "parent"
        );

        return res.status(200).json({
            success: true,
            count: parentReplies.length,
            messages: parentReplies
        });

    } catch (error) {
        console.error("Get teacher messages error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch teacher messages"
        });
    }
};


// 8. MARK TEACHER MESSAGE AS READ

const markTeacherMessageAsRead = async (req, res) => {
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

        const { messageId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(messageId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid message ID"
            });
        }

        const message = await Message.findOneAndUpdate(
            {
                _id: messageId,
                receiverId: teacher._id
            },
            { isRead: true },
            { new: true }
        );

        if (!message) {
            return res.status(404).json({
                success: false,
                message: "Message not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Message marked as read",
            data: message
        });

    } catch (error) {
        console.error("Mark teacher message as read error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to update message"
        });
    }
};

// EXPORT ALL CONTROLLERS

module.exports = {
    getStudentMessages,
    markMessageAsRead,
    sendClassMessage,
    getParentMessages,
    markParentMessageAsRead,
    sendParentReply,
    getTeacherMessages,
    markTeacherMessageAsRead
};