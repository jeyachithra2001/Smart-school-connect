import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
    getTeacherNotifications,
    markNotificationAsRead
} from "../services/notificationServices";
import "./Navbar.css";

function Navbar() {

    const location = useLocation();
    const navigate = useNavigate();

    const isTeacherPage = location.pathname.startsWith("/teacher");

    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [showNotifications, setShowNotifications] = useState(false);
    const [notificationError, setNotificationError] = useState("");

    // FETCH TEACHER NOTIFICATIONS
    useEffect(() => {

        if (!isTeacherPage) return;

        let isMounted = true;

        const fetchNotifications = async () => {
            try {
                setNotificationError("");

                const data = await getTeacherNotifications();

                if (isMounted && data.success) {
                    setNotifications(data.notifications || []);
                    setUnreadCount(data.unreadCount || 0);
                }

            } catch (error) {
                console.error("Notification error:", error);

                if (isMounted) {
                    setNotificationError("Unable to load notifications");
                }
            }
        };

        fetchNotifications();

        return () => {
            isMounted = false;
        };

    }, [isTeacherPage]);

    // MARK NOTIFICATION AS READ
    const handleNotificationClick = async (notificationId) => {

        try {
            const selectedNotification = notifications.find(
                (item) => item._id === notificationId
            );

            if (!selectedNotification) return;

            if (!selectedNotification.isRead) {

                const data = await markNotificationAsRead(notificationId);

                if (!data.success) return;

                setNotifications((prev) =>
                    prev.map((item) =>
                        item._id === notificationId
                            ? { ...item, isRead: true }
                            : item
                    )
                );

                setUnreadCount((prev) => Math.max(0, prev - 1));
            }

            setShowNotifications(false);

            // OPEN TEACHER PROGRESS REPORT PAGE
            navigate("/teacher/aiassistant");

        } catch (error) {
            console.error("Notification click error:", error);
            setNotificationError("Unable to open notification");
        }
    };

    // HIDE NOTIFICATIONS OUTSIDE TEACHER PAGES
    if (!isTeacherPage) {
        return null;
    }

    return (
        <div className="notification__wrapper">

            <button
                type="button"
                className="notification__bell"
                onClick={() =>
                    setShowNotifications((prev) => !prev)
                }
                aria-label={`Notifications, ${unreadCount} unread`}
                aria-expanded={showNotifications}
            >
                <span>🔔</span>

                {unreadCount > 0 && (
                    <span className="notification__count">
                        {unreadCount}
                    </span>
                )}
            </button>

            {showNotifications && (

                <div className="notification__dropdown">

                    <h3>Notifications</h3>

                    {notificationError && (
                        <p className="notification__error">
                            {notificationError}
                        </p>
                    )}

                    {notifications.length === 0 ? (

                        <p className="notification__empty">
                            No notifications yet.
                        </p>

                    ) : (

                        notifications.map((notification) => (

                            <button
                                type="button"
                                key={notification._id}
                                className={`notification__item ${
                                    !notification.isRead ? "unread" : ""
                                }`}
                                onClick={() =>
                                    handleNotificationClick(notification._id)
                                }
                            >

                                <h4>{notification.title}</h4>

                                <p>{notification.message}</p>

                                <small>
                                    {new Date(
                                        notification.createdAt
                                    ).toLocaleDateString()}
                                </small>

                            </button>

                        ))
                    )}

                </div>
            )}

        </div>
    );
}

export default Navbar;