const mongoose = require("mongoose") 

const attendanceSchema = new mongoose.Schema({
    studentId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    date: {
        type: Date,
        required: true
    },
    status: {
        type: String,
        enum: ["present", "absent"],
        required: true
    }
},
    {
        timestamps: true
    })


    //ONE ATTENDANCE RECORD PER STUDENT PER DAY
    attendanceSchema.index({studentId : 1, date : 1}, {unique : true})

    module.exports = mongoose.model("Attendance",attendanceSchema)