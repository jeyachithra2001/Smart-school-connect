import { useEffect, useState } from "react";
import "./TeacherMessages.css"

import {
    getTeacherClasses,
    sendClassMessage,
    getTeacherMessages,
    markTeacherMessageAsRead
} from "../../services/teacherMessageServices";

function TeacherMessages() {
    const [classes, setClasses] = useState([]);
    const [classId, setClassId] = useState("");
    const [title, setTitle] = useState("");
    const [message, setMessage] = useState("");
    const [previewMessage, setPreviewMessage] = useState("");
    const [successMessage, setSuccessMessage] = useState("");
    const [loading, setLoading] = useState(false);
    const [sending, setSending] = useState(false);

    const [messages, setMessages] = useState([]);
    const [selectedMessage, setSelectedMessage] = useState(null);
    const [inboxLoading, setInboxLoading] = useState(true);

    // FETCH TEACHER CLASSES
    useEffect(() => {
        const fetchClasses = async () => {
            try {
                setLoading(true);

                const data = await getTeacherClasses();
                setClasses(data.classes || []);

                if (data.classes?.length > 0) {
                    setClassId(data.classes[0]._id);
                }
            } catch (error) {
                setSuccessMessage(
                    error.response?.data?.message ||
                    "Failed to load classes"
                );
            } finally {
                setLoading(false);
            }
        };

        fetchClasses();
    }, []);

    // FETCH PARENT REPLIES
    const fetchTeacherMessages = async () => {
        try {
            setInboxLoading(true);

            const data = await getTeacherMessages();
            setMessages(data.messages || []);
        } catch (error) {
            console.error("Fetch teacher messages error:", error);
        } finally {
            setInboxLoading(false);
        }
    };

    useEffect(() => {
        fetchTeacherMessages();
    }, []);

    // OPEN MESSAGE AND MARK AS READ
    const handleOpenMessage = async (item) => {
        setSelectedMessage(item);

        if (!item.isRead) {
            try {
                await markTeacherMessageAsRead(item._id);

                setMessages(previous =>
                    previous.map(message =>
                        message._id === item._id
                            ? { ...message, isRead: true }
                            : message
                    )
                );

                setSelectedMessage(previous =>
                    previous?._id === item._id
                        ? { ...previous, isRead: true }
                        : previous
                );
            } catch (error) {
                console.error("Mark message as read error:", error);
            }
        }
    };

    // MESSAGE PREVIEW
    const handleImprove = () => {
        if (!title.trim() || !message.trim()) {
            setSuccessMessage("Please enter title and message");
            return;
        }

        setPreviewMessage(message.trim());
        setSuccessMessage("Preview generated. AI improvement will be connected later");
    };

    // SEND MESSAGE TO PARENTS
    const handleSend = async () => {
        if (!classId) {
            setSuccessMessage("Please select a class");
            return;
        }

        if (!title.trim() || !message.trim()) {
            setSuccessMessage("Please enter title and message");
            return;
        }

        if (!previewMessage) {
            setSuccessMessage("Please generate the message preview first");
            return;
        }

        try {
            setSending(true);
            setSuccessMessage("");

            const response = await sendClassMessage({
                classId,
                title: title.trim(),
                content: previewMessage
            });

            setSuccessMessage(
                `${response.message}. Sent to ${response.count} parent(s).`
            );

            setTitle("");
            setMessage("");
            setPreviewMessage("");
        } catch (error) {
            setSuccessMessage(
                error.response?.data?.message ||
                "Failed to send message"
            );
        } finally {
            setSending(false);
        }
    };

    const unreadCount = messages.filter(item => !item.isRead).length;

    return (
        <div className="teacher__message">

            {/* SEND MESSAGE SECTION */}
            <div className="teacher__message__header">
                <h1 className="page-title">Send Message</h1>
                <p>Share announcements and updates with parents</p>
            </div>

            <div className="teacher__message__container">

                <div className="message__form">

                    <label>Select Class</label>

                    <select
                        value={classId}
                        onChange={e => {
                            setClassId(e.target.value);
                            setPreviewMessage("");
                            setSuccessMessage("");
                        }}
                        disabled={loading || classes.length === 0}
                    >
                        {loading ? (
                            <option value="">Loading classes...</option>
                        ) : classes.length === 0 ? (
                            <option value="">No classes available</option>
                        ) : (
                            classes.map(item => (
                                <option key={item._id} value={item._id}>
                                    {item.className} - {item.section}
                                </option>
                            ))
                        )}
                    </select>

                    <label>Message Title</label>

                    <input
                        type="text"
                        value={title}
                        onChange={e => {
                            setTitle(e.target.value);
                            setPreviewMessage("");
                            setSuccessMessage("");
                        }}
                        placeholder="Enter message title"
                    />

                    <label>Write your Message</label>

                    <textarea
                        rows="7"
                        value={message}
                        onChange={e => {
                            setMessage(e.target.value);
                            setPreviewMessage("");
                            setSuccessMessage("");
                        }}
                        placeholder="Write your announcement or reminder here..."
                    />

                    <button
                        className="improve__message__btn"
                        onClick={handleImprove}
                    >
                        <i className="fa-solid fa-wand-magic-sparkles"></i>
                        Improve with AI
                    </button>
                </div>

                {previewMessage && (
                    <div className="message__preview">
                        <h2>Message Preview</h2>

                        <p className="preview__class">
                            To: Parents of {
                                classes.find(item => item._id === classId)?.className
                            }
                        </p>

                        <h3>{title}</h3>
                        <p>{previewMessage}</p>

                        <button
                            className="send__message__btn"
                            onClick={handleSend}
                            disabled={sending}
                        >
                            <i className="fa-solid fa-paper-plane"></i>
                            {sending ? "Sending..." : "Send Message"}
                        </button>
                    </div>
                )}

                {successMessage && (
                    <p className="message__feedback">
                        {successMessage}
                    </p>
                )}
            </div>

            {/* PARENT REPLIES INBOX */}
            <div className="teacher__inbox">

                <div className="teacher__inbox__header">
                    <div>
                        <h2>Parent Replies</h2>
                        <p>Messages received from parents</p>
                    </div>

                    <span>
                        {unreadCount} Unread
                    </span>

                    <button onClick={fetchTeacherMessages}>
                        Refresh
                    </button>
                </div>

                {inboxLoading ? (
                    <p>Loading parent replies...</p>
                ) : messages.length === 0 ? (
                    <p className="teacher__empty__inbox">
                        No parent replies received yet.
                    </p>
                ) : (
                    <div className="teacher__inbox__layout">

                        <div className="teacher__inbox__list">
                            {messages.map(item => (
                                <div
                                    key={item._id}
                                    className={`teacher__inbox__card ${
                                        selectedMessage?._id === item._id
                                            ? "active"
                                            : ""
                                    }`}
                                    onClick={() => handleOpenMessage(item)}
                                >
                                    <div className="teacher__inbox__card__top">
                                        <strong>
                                            {item.senderId?.name || "Parent"}
                                        </strong>

                                        {!item.isRead && (
                                            <span>New</span>
                                        )}
                                    </div>

                                    <h4>{item.title}</h4>

                                    <p>{item.content}</p>

                                    <small>
                                        {item.classId?.className || "Class"} ·{" "}
                                        {item.createdAt
                                            ? new Date(item.createdAt).toLocaleDateString()
                                            : ""}
                                    </small>
                                </div>
                            ))}
                        </div>

                        <div className="teacher__inbox__details">
                            {!selectedMessage ? (
                                <p>Select a parent reply to read it.</p>
                            ) : (
                                <>
                                    <h3>{selectedMessage.title}</h3>

                                    <p>
                                        From:{" "}
                                        {selectedMessage.senderId?.name || "Parent"}
                                    </p>

                                    <p>
                                        Class:{" "}
                                        {selectedMessage.classId?.className || "Not available"}
                                    </p>

                                    <div className="teacher__inbox__content">
                                        {selectedMessage.content}
                                    </div>

                                    <small>
                                        Received:{" "}
                                        {new Date(
                                            selectedMessage.createdAt
                                        ).toLocaleString()}
                                    </small>
                                </>
                            )}
                        </div>

                    </div>
                )}
            </div>
        </div>
    );
}

export default TeacherMessages;