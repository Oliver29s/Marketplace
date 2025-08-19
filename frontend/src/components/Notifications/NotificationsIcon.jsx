import React, { useState, useEffect } from 'react';
import { getNotifications, markNotificationAsRead } from '../../services/api';
import useAuthStore from '../../store/authStore';
import NotificationsDropdown from './NotificationsDropdown';

const NotificationsIcon = () => {
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const token = useAuthStore((state) => state.token);

    useEffect(() => {
        if (token) {
            const fetchNotifications = async () => {
                try {
                    const data = await getNotifications(token);
                    setNotifications(data);
                    setUnreadCount(data.filter(n => !n.is_read).length);
                } catch (error) {
                    console.error("Error fetching notifications:", error);
                }
            };
            fetchNotifications();
        }
    }, [token]);

    const handleNotificationClick = async (notificationId) => {
        try {
            await markNotificationAsRead(notificationId, token);
            setNotifications(notifications.map(n => n.id === notificationId ? { ...n, is_read: true } : n));
            setUnreadCount(unreadCount - 1);
        } catch (error) {
            console.error("Error marking notification as read:", error);
        }
    };

    return (
        <div style={{ position: 'relative' }}>
            <button onClick={() => setDropdownOpen(!dropdownOpen)}>
                Notificaciones {unreadCount > 0 && `(${unreadCount})`}
            </button>
            {dropdownOpen && (
                <NotificationsDropdown
                    notifications={notifications}
                    onNotificationClick={handleNotificationClick}
                />
            )}
        </div>
    );
};

export default NotificationsIcon;
