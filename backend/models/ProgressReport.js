const mongoose = require("mongoose"); 

const progressReportSchema = new mongoose.Schema(
    {
        parentId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        studentId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        teacherId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        originalReport: {
            type: String,
            required: true,
            trim: true
        },

        aiSummary: {
            type: String,
            required: true,
            trim: true
        },

        status: {
            type: String,
            enum: ["sent", "reviewed"],
            default: "sent"
        }

    },
    { timestamps: true }
);

const ProgressReport = mongoose.model(
    "ProgressReport",
    progressReportSchema
);

module.exports = ProgressReport;