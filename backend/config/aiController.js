const { generateAIResponse } = require("../services/aiService")
const User = require("../models/User")

const generateAnswer = async (req, res) => {
    try {
        const { question } = req.body

        //VALIDATE THE STUDENT'S QUESTION
        if (!question || typeof question !== "string" || question.trim()) {
            return res.status(400).json({ success: false, message: "Please enter your question" })
        }

        //CHECK WHETHER THE LOGGED IN USER IS A STUDENT
        const student = await User.findOne({firebaseUid: req.firebaseUser.uid, role: "student"})
        if(!student) {
            return res.status(403).json({success: false, message: "Only students can access the AI Assistant"})
        }

        //CALL GROQ FIRST , THEN GEMINI IF GROQ FAILS
        const result = await generateAIResponse(question)
        return res.status(200).json({
            success: true, message: "AI response generated successfully",
            amswer: result.answer, provider: result.provider
        })

    } catch (error) {
        console.error("AI Controller Error: ", error.message)
        const isValidationError = error.message === "Please enter a valid question" ||
            error.message === "Question must be 2000 characters pr fewer"
        return res.status(isValidationError ? 400 : 503).json({
            success: false, message: isValidationError ?
                error.message : "AI Assistant is temporarily unavailable. Please try again."
        })
    }
}

module.exports = { generateAnswer }