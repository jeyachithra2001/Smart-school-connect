import { useEffect, useState } from "react"
import "./StudentMessages.css"
import { getStudentMessages } from "../../services/messageServices"

function StudentMessages() {

    const [messages, setMessages] = useState([])
    const [search, setSearch] = useState("")
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState("")
    const [selectedId, setSelectedId] = useState(null)


    // Fetch messages from MongoDB
    const fetchMessages = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await getStudentMessages();

            setMessages(response.messages || []);

        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Unable to load messages"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchMessages();
    }, []);

    // Mark message as read
    const handleMessageClick = async (message) => {

        setSelectedId(message._id);

        if (message.isRead) return;

        // Update UI immediately
        setMessages((previousMessages) =>
            previousMessages.map((item) =>
                item._id === message._id
                    ? { ...item, isRead: true }
                    : item
            )
        );

        try {
            await markMessageAsRead(message._id);

        } catch (error) {

            // Restore unread status if API fails
            setMessages((previousMessages) =>
                previousMessages.map((item) =>
                    item._id === message._id
                        ? { ...item, isRead: false }
                        : item
                )
            )
            setError(
                error.response?.data?.message ||
                "Unable to update message"
            );
        }
    };

    //SEARCH MESSAGES
    const filteredMessages = messages.filter((message) => {
        const serachText = search.toLowerCase()
        const title = message.title || ""
        const content = message.content || ""
        const sender = message.senderId?.name || ""

        return (
            title.toLowerCase().includes(serachText) ||
            content.toLowerCase().includes(serachText) ||
            sender.toLowerCase().includes(serachText)
        )
    })

    //FORMAT MESSAGE TIME
    const formatTime = (date) => {
        if (!date) return ""

        const messageDate = new Date(date)
        const now = new Date()
        const difference = now - messageDate

        const minutes = Math.floor(difference / 60000)
        const hours = Math.floor(difference / 3600000)
        const days = Math.floor(difference / 86400000)

        if (minutes < 1) return "Just now"
        if (minutes < 60) return `${minutes}m ago`
        if (hours < 24) return `${hours}h ago`
        if (days < 7) return `${days}d ago`

        return messageDate.toLocaleDateString()
    }

    return (

        <div className="container">
            <h2 className="page-title">Messages</h2>

            {/* Search */}
            <div className="search">
                <span>🔍︎</span>
                <input
                    type="text" placeholder="Search Messages..." value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
            </div>

            {/* Messages */}
            <div className="message__container">
                {loading ? (
                    <p className="message__feedback"> Loading messages... </p>
                ) : error && messages.length === 0 ? (
                    <p className="message__feedback">{error}</p>
                ) : filteredMessages.length > 0 ? (
                    filteredMessages.map((message) => (
                        <div
                            key={message._id}
                            className={`message ${message.isRead ? "message_read" : "message_unread"}`}
                            onClick={() => handleMessageClick(message)}>
                            <div className="message__left">
                                <span><i className="fa-solid fa-envelope"></i></span>
                                <div>
                                    <h4>{message.title}</h4>
                                    <p>{message.content}</p>
                                    <small className="message__sender">
                                        From: {message.senderId?.name || "School"}
                                        {message.senderId?.role ? ` (${message.senderId.role})` : ""}
                                    </small>
                                </div>
                            </div>

                            <div className="message__time">
                                <p>{formatTime(message.createdAt)}</p>
                                {!message.isRead && (
                                    <p className="message__notify">●</p>
                                )}
                            </div>
                        </div>
                    ))
                ) : (
                    <p className="message__feedback">
                        {search ? "No matching messages found" : "No messages available"}</p>
                )}
                {error && messages.length > 0 && (
                    <p className="message__feedback">{error}</p>
                )}
            </div>
        </div>
    );
}

export default StudentMessages;