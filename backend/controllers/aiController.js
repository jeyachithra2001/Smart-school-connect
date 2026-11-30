const { generateAIResponse } = require("../services/aiService");
const User = require("../models/User");

const generateAnswer = async (req, res) => {
    try {
        const { question } = req.body;

        // VALIDATE QUESTION
        if (
            !question ||
            typeof question !== "string" ||
            !question.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Please enter your question"
            });
        }

        // CHECK ACTIVE STUDENT
        const student = await User.findOne({
            firebaseUid: req.firebaseUser.uid,
            role: "student",
            isActive: true
        });

        if (!student) {
            return res.status(403).json({
                success: false,
                message: "Only active students can access the AI Assistant"
            });
        }

        // GENERATE AI ANSWER
        const result = await generateAIResponse(question.trim());

        return res.status(200).json({
            success: true,
            message: "AI response generated successfully",
            answer: result.answer,
            provider: result.provider
        });

    } catch (error) {
        console.error("AI Controller Error:", error.message);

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

module.exports = { generateAnswer };