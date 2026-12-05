const mongoose = require("mongoose")

const userSchema = new mongoose.Schema({
    firebaseUid : {
        type : String,
        required : true,
        unique : true,
        trim : true
    },
    name: {
        type: String,
        required: true,
        trim: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },
    role: {
        type: String,
        required: true,
        enum: ["student", "teacher", "parent"]
    },
    grade: {
        type: String,
        default : ""
    },
    section: {
        type: String,
        trim: true
    },
    parentId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        default : null
    },
    linkedStudents: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User"
        }
    ],
    profileImg : {
        type : String,
        default : ""
    },
    isActive : {
        type : Boolean, 
        default : true
    },
    studentCode: {
        type : String,
        unique: true,
        sparse: true,
        trim: true
    }
},
    {
        timestamps: true
    }
)

const User = mongoose.model("User", userSchema)

module.exports = User