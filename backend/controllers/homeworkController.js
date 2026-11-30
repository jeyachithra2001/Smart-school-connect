const mongoose = require("mongoose")
const User = require("../models/User")
const Homework = require("../models/Homework")
const Class = require("../models/Class")


//HELPER FUNCTION TO FIND LOOGED IN STUDENT
const findStudent = async (req,res) => {
    return await User.findOne({firebaseUid: req.firebaseUser.uid, role: "student", isActive: true})
}

//GET ALL STUDENT HOMEWORK
const getStudentHomework = async (req,res) => {
    try{
        const student = await findStudent(req)

        if(!student){
            return res.status(404).json({success: false, message: "Student not found"})
        }

        const {status} = req.query

        //VALIDATE STATUS FILTER
        if(status && !["pending", "completed"].includes(status)){
            return res.status(400).json({success: false, message :"Invalid homework status"})
        }

        const filter = {studentId: student._id, type: "parentSubtask"}

        if(status){
            filter.status = status
        }

        const homework = await Homework.find(filter).populate("parentId", "name").sort({createdAt: -1})

        res.status(200).json({success: true, count: homework.length, homework})
    } catch (error) {
        res.status(500).json({success: false, message :"Failed to fetch homework", error: error.message})
    }
}

//GET SINGLE HOMEWORK DETAILS
const getHomeworkById = async (req,res) => {
    try{
        const student = await findStudent(req)

        if(!student){
            return res.status(404).json({success: false, message: "Student not found"})
        }

        const {id} = req.params

        if(!mongoose.Types.ObjectId.isValid(id)){
            return res.status(400).json({success: false, message : "Invalid homework ID"})
        }

        const homework = await Homework.findOne({
            _id: id,
            studentId : student._id,
            type : "parentSubtask"
        }).populate("parentId","name")

        if(!homework){
            return res.status(404).json({success: false, message : "Homework not found"})
        }

        res.status(200).json({success: true, homework})
    } catch (error) {
        res.status(500).json({success: false, message : "Failed to fetch homework details", error: error.message})
    }
}

//MARK HOMEWORK AS COMPLETED
const completedHomework = async (req,res) => {
    try{
        const student = await findStudent(req)
        if(!student){
            return res.status(404).json({success: false, message :"Student not found"})
        }
        const {id} = req.params
        if(!mongoose.Types.ObjectId.isValid(id)){
            return res.status(400).json({success: false, message : "Invalid homework Id"})
        }
        const homework = await Homework.findOne({_id: id, studentId: student._id, type: "parentSubtask"})
        if(!homework){
            return res.status(404).json({success: false, message : "Homework not found"})
        }
        if(homework.status === "completed"){
            return res.status(400).json({success: false, message : "Homework is already completed"})
        }
        homework.status = "completed"
        await homework.save()
        res.status(200).json({success: true, message : "Homework completed successfully", homework})
    } catch (error) {
        res.status(500).json({success: false, message : "Failed to complete homework", error : error.message})
    }
}

// CREATE TEACHER HOMEWORK
const createTeacherHomework = async (req, res) => {
    try {
        // 1. Find logged-in teacher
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

        // 2. Get data from frontend
        const { title, description, subject, classId, dueDate } = req.body;

        // 3. Validate required fields
        if (!title?.trim() || !subject?.trim() || !classId) {
            return res.status(400).json({
                success: false,
                message: "Title, subject and class are required"
            });
        }

        // 4. Validate class ID
        if (!mongoose.Types.ObjectId.isValid(classId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid class ID"
            });
        }

        // 5. Check whether this class belongs to teacher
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

        // 6. Validate due date if provided
        let parsedDueDate = null;

        if (dueDate) {
            parsedDueDate = new Date(dueDate);

            if (Number.isNaN(parsedDueDate.getTime())) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid due date"
                });
            }
        }

        // 7. Save homework
        const homework = await Homework.create({
            title: title.trim(),
            description: description?.trim() || "",
            subject: subject.trim(),
            className: selectedClass.className,
            classId: selectedClass._id,
            teacherId: teacher._id,
            type: "teacherTask",
            dueDate: parsedDueDate
        });

        // 8. Send response
        res.status(201).json({
            success: true,
            message: "Homework created successfully",
            homework
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to create homework",
            error: error.message
        });
    }
};

// GET ALL TEACHER HOMEWORK
const getTeacherHomework = async (req, res) => {
    try {
        // 1. Find logged-in teacher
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

        // 2. Get optional filters
        const { classId, subject, status } = req.query;

        // 3. Build filter
        const filter = {
            teacherId: teacher._id,
            type: "teacherTask"
        };

        if (classId) {
            if (!mongoose.Types.ObjectId.isValid(classId)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid class ID"
                });
            }

            filter.classId = classId;
        }

        if (subject) {
            filter.subject = subject;
        }

        if (status) {
            if (!["pending", "completed"].includes(status)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid homework status"
                });
            }

            filter.status = status;
        }

        // 4. Fetch homework
        const homework = await Homework.find(filter)
            .populate("classId", "className section")
            .sort({ createdAt: -1 });

        // 5. Send response
        res.status(200).json({
            success: true,
            count: homework.length,
            homework
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch teacher homework",
            error: error.message
        });
    }
};

// UPDATE TEACHER HOMEWORK
const updateTeacherHomework = async (req, res) => {
    try {
        // 1. Find logged-in teacher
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

        // 2. Get homework ID
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid homework ID"
            });
        }

        // 3. Find homework created by this teacher
        const homework = await Homework.findOne({
            _id: id,
            teacherId: teacher._id,
            type: "teacherTask"
        });

        if (!homework) {
            return res.status(404).json({
                success: false,
                message: "Homework not found"
            });
        }

        // 4. Get updated fields
        const { title, description, subject, classId, dueDate } = req.body;

        // 5. Validate provided fields
        if (title !== undefined) {
            if (typeof title !== "string" || !title.trim()) {
                return res.status(400).json({
                    success: false,
                    message: "Title cannot be empty"
                });
            }
            homework.title = title.trim();
        }

        if (description !== undefined) {
            if (typeof description !== "string") {
                return res.status(400).json({
                    success: false,
                    message: "Invalid description"
                });
            }
            homework.description = description.trim();
        }

        if (subject !== undefined) {
            if (typeof subject !== "string" || !subject.trim()) {
                return res.status(400).json({
                    success: false,
                    message: "Subject cannot be empty"
                });
            }
            homework.subject = subject.trim();
        }

        if (classId !== undefined) {
            if (!mongoose.Types.ObjectId.isValid(classId)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid class ID"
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

            homework.classId = selectedClass._id;
            homework.className = selectedClass.className;
            homework.className = selectedClass.className;
        }

        if (dueDate !== undefined) {
            if (dueDate === null || dueDate === "") {
                homework.dueDate = null;
            } else {
                const parsedDate = new Date(dueDate);

                if (Number.isNaN(parsedDate.getTime())) {
                    return res.status(400).json({
                        success: false,
                        message: "Invalid due date"
                    });
                }

                homework.dueDate = parsedDate;
            }
        }

        // 6. Save updated homework
        await homework.save();

        res.status(200).json({
            success: true,
            message: "Homework updated successfully",
            homework
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to update homework",
            error: error.message
        });
    }
};

// DELETE TEACHER HOMEWORK
const deleteTeacherHomework = async (req, res) => {
    try {
        // 1. Find logged-in teacher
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

        // 2. Get homework ID
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid homework ID"
            });
        }

        // 3. Find homework created by this teacher
        const homework = await Homework.findOne({
            _id: id,
            teacherId: teacher._id,
            type: "teacherTask"
        });

        if (!homework) {
            return res.status(404).json({
                success: false,
                message: "Homework not found"
            });
        }

        // 4. Check whether parent tasks already exist
        const hasChildTasks = await Homework.exists({
            parentTaskId: homework._id
        });

        if (hasChildTasks) {
            return res.status(409).json({
                success: false,
                message: "Cannot delete homework because parent tasks already exist"
            });
        }

        // 5. Delete homework
        await Homework.deleteOne({
            _id: homework._id
        });

        res.status(200).json({
            success: true,
            message: "Homework deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to delete homework",
            error: error.message
        });
    }
};

module.exports = {getStudentHomework, getHomeworkById, completedHomework, createTeacherHomework,
     getTeacherHomework, updateTeacherHomework, deleteTeacherHomework}