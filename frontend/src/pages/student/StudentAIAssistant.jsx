import { useState } from "react";
import "./StudentAIAssistant.css";
import roboImg from "../../assets/robo.png";
import { askAI } from "../../services/aiServices";

function StudentAIAssistant() {

    const [question, setQuestion] = useState("");

    const [messages, setMessages] = useState([
        {
            sender: "ai",
            text: "Hello! I'm your AI study assistant. How can I help you today?"
        }
    ]);

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const suggestions = [
        "Summarize my homework",
        "Explain a difficult topic",
        "Create a quiz for me"
    ];

    // SEND QUESTION TO AI
    const handleSend = async (e) => {
        e.preventDefault();

        const userQuestion = question.trim();

        if (!userQuestion || loading) return;

        setMessages((prev) => [
            ...prev,
            { sender: "user", text: userQuestion }
        ]);

        setQuestion("");
        setError("");
        setLoading(true);

        try {
            const response = await askAI(userQuestion);

            if (!response.success || !response.answer) {
                throw new Error("Invalid AI response");
            }

            setMessages((prev) => [
                ...prev,
                {
                    sender: "ai",
                    text: response.answer,
                    provider: response.provider
                }
            ]);

        } catch (err) {
            console.error("AI Assistant Error:", err);

            setError(
                err.response?.data?.message ||
                err.message ||
                "Unable to get an AI response. Please try again."
            );

        } finally {
            setLoading(false);
        }
    };

    // SUGGESTION BUTTON
    const handleSuggestion = (suggestion) => {
        setQuestion(suggestion);
        setError("");
    };

    // CLEAR CHAT
    const handleClear = () => {
        if (loading) return;

        setMessages([
            {
                sender: "ai",
                text: "Hello! I'm your AI study assistant. How can I help you today?"
            }
        ]);

        setQuestion("");
        setError("");
    };

    return (
        <div className="ai__assistant">

            <div className="ai__header">

                <div className="ai__header__text">
                    <h2>AI Assistant</h2>
                    <p>Ask anything about your studies!</p>
                </div>

                <div className="ai__robot">
                    <img src={roboImg} alt="Robot assistant" />
                </div>

            </div>

            <div className="ai__suggestions">

                {suggestions.map((item, index) => (
                    <button
                        key={index}
                        type="button"
                        onClick={() => handleSuggestion(item)}
                        disabled={loading}
                    >
                        {item}
                    </button>
                ))}

            </div>

            <div className="ai__chat__area">

                {messages.map((message, index) => (

                    <div
                        key={index}
                        className={`ai__message__row ${
                            message.sender === "user"
                                ? "user__row"
                                : "bot__row"
                        }`}
                    >

                        {message.sender === "ai" && (
                            <div className="ai__bot__icon">🤖</div>
                        )}

                        <div
                            className={`ai__message ${
                                message.sender === "user"
                                    ? "user__message"
                                    : "bot__message"
                            }`}
                        >
                            {message.text}

                            {message.provider && (
                                <small className="ai__provider">
                                    Powered by {
                                        message.provider === "groq"
                                            ? "Groq"
                                            : "Gemini"
                                    }
                                </small>
                            )}

                        </div>

                    </div>

                ))}

                {loading && (
                    <div className="ai__message__row bot__row">
                        <div className="ai__bot__icon">🤖</div>
                        <div className="ai__message bot__message">
                            Thinking...
                        </div>
                    </div>
                )}

                {error && (
                    <p className="ai__error">{error}</p>
                )}

            </div>

            <form
                className="ai__input__area"
                onSubmit={handleSend}
            >

                <input
                    type="text"
                    placeholder="Type your question..."
                    value={question}
                    onChange={(e) => setQuestion(e.target.value)}
                    disabled={loading}
                />

                <button
                    type="submit"
                    aria-label="Send message"
                    disabled={loading || !question.trim()}
                >
                    <i className="fa-solid fa-paper-plane"></i>
                </button>

                <button
                    type="button"
                    onClick={handleClear}
                    disabled={loading}
                >
                    Clear
                </button>

            </form>

        </div>
    );
}

export default StudentAIAssistant;