const mongoose = require("mongoose")

const homeworkSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        trim: true
    },
    description: {
        type: String,
        default: ""
    },
    teacherId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        default: null
    },
    parentId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        default: null
    },
    studentId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: function(){
            return this.type === "parentSubtask"
        },
        default: null 
    },
    parentTaskId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Homework",
        default: null
    },
    className : {
        type : String,
        trim : true,
        required: true
    },
    subject : {
        type : String,
        trim : true,
        required: true
    },
    classId : {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Class",
        required: function(){
            return this.type === "teacherTask"
        },
        default : null
    },
    type: {
        type: String,
        enum: ["teacherTask", "parentTask", "parentSubtask"],
        required: true
    },
    status: {
        type: String,
        enum: ["pending", "completed"],
        default: "pending"
    },
    dueDate: {
        type: Date,
        default: null
    }
},
    {
        timestamps: true
    }
)

const Homework = mongoose.model("Homework", homeworkSchema)

module.exports = Homework