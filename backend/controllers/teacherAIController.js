const User = require("../models/User");
const { generateAIResponse } = require("../services/aiService");

// TEACHER MESSAGE SYSTEM PROMPT
const TEACHER_SYSTEM_PROMPT = `
You are Smart School Connect AI Assistant for teachers.

Your role is to help teachers write professional school messages
for students and parents.

Rules:
1. Use simple, polite and professional English.
2. Correct grammar and spelling.
3. Keep the original meaning of the teacher's instructions.
4. Make messages clear, friendly and easy to understand.
5. Use an appropriate greeting and closing when suitable.
6. Do not add unsupported dates, events or information.
7. Return only the improved message.
8. Do not answer unrelated questions.
`;

// GENERATE TEACHER MESSAGE
const generateTeacherMessage = async (req, res) => {
    try {
        const teacher = await User.findOne({
            firebaseUid: req.firebaseUser.uid,
            role: "teacher",
            isActive: true
        });

        if (!teacher) {
            return res.status(403).json({
                success: false,
                message: "Teacher access denied"
            });
        }

        const { prompt } = req.body;

        if (!prompt || typeof prompt !== "string" || !prompt.trim()) {
            return res.status(400).json({
                success: false,
                message: "Please enter your message or instructions"
            });
        }

        const result = await generateAIResponse(
            prompt,
            TEACHER_SYSTEM_PROMPT
        );

        return res.status(200).json({
            success: true,
            message: "Message generated successfully",
            generatedMessage: result.answer,
            provider: result.provider
        });

    } catch (error) {
        console.error("Teacher AI error:", error);

        return res.status(503).json({
            success: false,
            message: "Unable to generate message. Please try again."
        });
    }
};

module.exports = {
    generateTeacherMessage
};