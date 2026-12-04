const User = require("../models/User"); 
const ProgressReport = require("../models/ProgressReport");

// GET TEACHER PROGRESS REPORTS
const getTeacherProgressReports = async (req, res) => {
  try {
    const teacher = await User.findOne({
      firebaseUid: req.firebaseUser.uid,
      role: "teacher",
      isActive: true
    });

    if (!teacher) {
      return res.status(403).json({
        success: false,
        message: "Teacher not found"
      });
    }

    const reports = await ProgressReport.find({
      teacherId: teacher._id
    })
      .populate("studentId", "name grade section")
      .populate("parentId", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      reports
    });

  } catch (error) {
    console.error("Get teacher reports error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch progress reports"
    });
  }
};


// MARK REPORT AS REVIEWED
const markProgressReportReviewed = async (req, res) => {
  try {
    const teacher = await User.findOne({
      firebaseUid: req.firebaseUser.uid,
      role: "teacher",
      isActive: true
    });

    if (!teacher) {
      return res.status(403).json({
        success: false,
        message: "Teacher not found"
      });
    }

    const report = await ProgressReport.findOne({
      _id: req.params.reportId,
      teacherId: teacher._id
    });

    if (!report) {
      return res.status(404).json({
        success: false,
        message: "Progress report not found"
      });
    }

    report.status = "reviewed";
    await report.save();

    return res.status(200).json({
      success: true,
      message: "Report marked as reviewed",
      report
    });

  } catch (error) {
    console.error("Review report error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update report"
    });
  }
};


module.exports = {
  getTeacherProgressReports,
  markProgressReportReviewed
};