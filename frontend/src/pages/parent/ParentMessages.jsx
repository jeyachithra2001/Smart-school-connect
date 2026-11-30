import { useEffect, useState } from "react";
import {
    getParentMessages,
    markParentMessageAsRead,
    sendParentReply
} from "../../services/parentMessageServices";

import "./ParentMessages.css";

function ParentMessages() {
    const [messages, setMessages] = useState([]);
    const [selectedMessage, setSelectedMessage] = useState(null);
    const [reply, setReply] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [sending, setSending] = useState(false);

    // FETCH PARENT MESSAGES
    const fetchMessages = async () => {
        try {
            setLoading(true);
            setError("");

            const data = await getParentMessages();

            setMessages(data.messages || []);
        } catch (error) {
            console.error("Fetch messages error:", error);
            setError(
                error.response?.data?.message ||
                "Unable to load messages."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchMessages();
    }, []);

    // OPEN MESSAGE AND MARK AS READ
    const handleOpenMessage = async (message) => {
        setSelectedMessage(message);
        setReply("");

        if (!message.isRead) {
            try {
                await markParentMessageAsRead(message._id);

                setMessages((previousMessages) =>
                    previousMessages.map((item) =>
                        item._id === message._id
                            ? { ...item, isRead: true }
                            : item
                    )
                );
            } catch (error) {
                console.error("Mark as read error:", error);
            }
        }
    };

    // SEND REPLY TO TEACHER
    const handleSendReply = async () => {
        if (!reply.trim()) {
            setError("Please enter your reply.");
            return;
        }

        try {
            setSending(true);
            setError("");

            await sendParentReply(
                selectedMessage._id,
                reply.trim()
            );

            setReply("");
            alert("Reply sent successfully!");

        } catch (error) {
            console.error("Send reply error:", error);
            setError(
                error.response?.data?.message ||
                "Unable to send reply."
            );
        } finally {
            setSending(false);
        }
    };

    if (loading) {
        return <div className="parent-messages-page">Loading messages...</div>;
    }

    return (
        <div className="parent-messages-page">

            <div className="parent-messages-header">
                <div>
                    <h2>Messages</h2>
                    <p>Communicate with your child's teachers</p>
                </div>

                <span className="message-count">
                    {messages.length} Messages
                </span>
            </div>

            {error && (
                <p className="message-error">{error}</p>
            )}

            <div className="parent-messages-container">

                {/* MESSAGE LIST */}
                <div className="parent-message-list">
                    <h3>Inbox</h3>

                    {messages.length === 0 ? (
                        <p className="empty-messages">
                            No messages available.
                        </p>
                    ) : (
                        messages.map((message) => (
                            <div
                                key={message._id}
                                className={`parent-message-card ${
                                    selectedMessage?._id === message._id
                                        ? "active"
                                        : ""
                                }`}
                                onClick={() => handleOpenMessage(message)}
                            >
                                <div className="message-card-top">
                                    <strong>
                                        {message.senderId?.name || "Teacher"}
                                    </strong>

                                    {!message.isRead && (
                                        <span className="unread-badge">
                                            New
                                        </span>
                                    )}
                                </div>

                                <h4>{message.title}</h4>

                                <p>
                                    {message.content}
                                </p>

                                <small>
                                    {new Date(message.createdAt).toLocaleDateString()}
                                </small>
                            </div>
                        ))
                    )}
                </div>

                {/* MESSAGE DETAILS */}
                <div className="parent-message-details">

                    {!selectedMessage ? (
                        <div className="select-message">
                            <h3>Select a message</h3>
                            <p>Choose a message from your inbox to read and reply.</p>
                        </div>
                    ) : (
                        <>
                            <div className="message-details-header">
                                <h3>{selectedMessage.title}</h3>

                                <p>
                                    From: {selectedMessage.senderId?.name || "Teacher"}
                                </p>
                            </div>

                            <div className="message-content">
                                {selectedMessage.content}
                            </div>

                            <div className="parent-reply-section">
                                <h4>Reply to Teacher</h4>

                                <textarea
                                    value={reply}
                                    onChange={(e) => setReply(e.target.value)}
                                    placeholder="Type your reply..."
                                    rows="5"
                                />

                                <button
                                    onClick={handleSendReply}
                                    disabled={sending}
                                >
                                    {sending ? "Sending..." : "Send Reply"}
                                </button>
                            </div>
                        </>
                    )}

                </div>
            </div>
        </div>
    );
}

export default ParentMessages;