const Groq = require("groq-sdk");

// GROQ CLIENT
const groq = process.env.GROQ__API__KEY
    ? new Groq({ apiKey: process.env.GROQ__API__KEY })
    : null;

// GEMINI CLIENT
let geminiClient = null;

// STUDENT AI PROMPT
const SYSTEM_PROMPT = `
You are Smart School Connect AI Assistant.

Your role is to help students with:
1. Homework questions
2. Difficult academic topics
3. Quiz preparation
4. Simple explanations
5. Study guidance

Rules:
- Use simple English.
- Explain concepts step by step.
- Be friendly and encouraging.
- Give school-level answers.
- Do not provide harmful or inappropriate content.
- If a question is unclear, ask the student to clarify.
`;

// GROQ FUNCTION
async function askGroq(question, systemPrompt) {
    if (!groq) {
        throw new Error("Groq API key is missing");
    }

    const response = await groq.chat.completions.create({
        model: process.env.GROQ__MODEL || "openai/gpt-oss-120b",
        messages: [
            {
                role: "system",
                content: systemPrompt
            },
            {
                role: "user",
                content: question
            }
        ],
        temperature: 0.7,
        max_tokens: 1000
    });

    const answer = response.choices?.[0]?.message?.content;

    if (!answer) {
        throw new Error("Groq returned an empty response");
    }

    return answer;
}

// GEMINI FUNCTION
async function askGemini(question, systemPrompt) {
    if (!process.env.GEMINI__API__KEY) {
        throw new Error("Gemini API key is missing");
    }

    if (!geminiClient) {
        const { GoogleGenAI } = await import("@google/genai");

        geminiClient = new GoogleGenAI({
            apiKey: process.env.GEMINI__API__KEY
        });
    }

    const response = await geminiClient.models.generateContent({
        model: process.env.GEMINI__MODEL || "gemini-3.8-flash",
        contents: `${systemPrompt}\n\nUser input: ${question}`,
        config: {
            temperature: 0.7,
            maxOutputTokens: 1000
        }
    });

    const answer = response.text;

    if (!answer) {
        throw new Error("Gemini returned an empty response");
    }

    return answer;
}

// MAIN FUNCTION: GROQ FIRST, GEMINI FALLBACK
async function generateAIResponse(
    question,
    systemPrompt = SYSTEM_PROMPT
) {
    if (
        !question ||
        typeof question !== "string" ||
        !question.trim()
    ) {
        throw new Error("Please enter a valid question");
    }

    const cleanQuestion = question.trim();

    if (cleanQuestion.length > 2000) {
        throw new Error("Question must be 2000 characters or fewer");
    }

    // TRY GROQ FIRST
    if (groq) {
        try {
            const answer = await askGroq(cleanQuestion, systemPrompt);

            return {
                success: true,
                answer,
                provider: "groq"
            };

        } catch (groqError) {
            console.error("Groq failed:", groqError.message);
            console.log("Trying Gemini fallback");
        }
    }

    // GEMINI FALLBACK
    try {
        const answer = await askGemini(cleanQuestion, systemPrompt);

        return {
            success: true,
            answer,
            provider: "gemini"
        };

    } catch (geminiError) {
        console.error("Gemini failed:", geminiError.message);

        throw new Error(
            "Both AI Providers are currently unavailable"
        );
    }
}

module.exports = {
    generateAIResponse
};