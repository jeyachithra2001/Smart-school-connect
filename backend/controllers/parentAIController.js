const { generateAIResponse } = require("../services/aiService");
const User = require("../models/User");

// PARENT AI SYSTEM PROMPT
const PARENT_REPORT_PROMPT = `
You are Smart School Connect Parent Progress Report Assistant.

Your task is to convert a parent's homework progress description
into a short, professional report for the child's teacher.

Rules:
- Use simple, clear and professional English.
- Keep the report short (3 to 5 sentences).
- Mention only information provided by the parent.
- Do not invent completed tasks, marks, grades or achievements.
- Correct grammar and improve sentence structure.
- Use a respectful and positive tone.
- Do not add greetings, titles or unnecessary explanations.
- Return only the progress report.
`;

// GENERATE PARENT PROGRESS SUMMARY
const generateProgressSummary = async (req, res) => {
    try {
        const parent = await User.findOne({
            firebaseUid: req.firebaseUser.uid,
            role: "parent",
            isActive: true
        });

        if (!parent) {
            return res.status(403).json({
                success: false,
                message: "Only parents can access this AI Assistant"
            });
        }

        const { studentId, progress } = req.body;

        if (
            !studentId ||
            typeof progress !== "string" ||
            !progress.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Please select a child and enter progress details"
            });
        }

        if (progress.trim().length > 2000) {
            return res.status(400).json({
                success: false,
                message: "Progress details must be 2000 characters or fewer"
            });
        }

        // VERIFY CHILD-PARENT RELATIONSHIP
        const child = await User.findOne({
            _id: studentId,
            role: "student",
            parentId: parent._id,
            isActive: true
        });

        const isLinked = parent.linkedStudents.some(
            (id) => id.toString() === studentId
        );

        if (!child || !isLinked) {
            return res.status(403).json({
                success: false,
                message: "You cannot generate a report for this child"
            });
        }

        // GENERATE SUMMARY USING GROQ OR GEMINI
        const result = await generateAIResponse(
            `Child name: ${child.name}\nParent's progress details: ${progress.trim()}`,
            PARENT_REPORT_PROMPT
        );

        return res.status(200).json({
            success: true,
            message: "Progress summary generated successfully",
            summary: result.answer,
            provider: result.provider
        });

    } catch (error) {
        console.error("Parent AI Controller Error:", error.message);

        const isValidationError =
            error.message === "Please enter a valid question" ||
            error.message === "Question must be 2000 characters or fewer";

        return res.status(isValidationError ? 400 : 503).json({
            success: false,
            message: isValidationError
                ? error.message
                : "AI Assistant is temporarily unavailable. Please try again."
        });
    }
};

module.exports = {
    generateProgressSummary
};