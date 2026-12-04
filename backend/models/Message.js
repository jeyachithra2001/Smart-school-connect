const mongoose = require("mongoose")

const messageSchema = new mongoose.Schema({
        senderId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true 
        },
        receiverId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        classId : {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Class",
            default: null
        },
        title : {
            type : String,
            required : true,
            trim : true
        },
        content: {
            type: String,
            required: true,
            trim: true
        },
        isRead: {
            type: Boolean,
            default: false
        }
    },
    {
        timestamps: true
    })

    const Message = mongoose.model("Message", messageSchema)

    module.exports = Message