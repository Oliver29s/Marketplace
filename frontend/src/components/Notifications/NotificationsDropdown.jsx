import React from 'react';

const NotificationsDropdown = ({ notifications, onNotificationClick }) => {
    return (
        <div style={{ position: 'absolute', top: '40px', right: '0', border: '1px solid #ccc', background: 'white', padding: '10px', zIndex: '100' }}>
            {notifications.length === 0 ? (
                <p>No hay notificaciones.</p>
            ) : (
                notifications.map((notification) => (
                    <div
                        key={notification.id}
                        style={{
                            padding: '5px',
                            cursor: 'pointer',
                            backgroundColor: notification.is_read ? '#f0f0f0' : 'white',
                        }}
                        onClick={() => onNotificationClick(notification.id)}
                    >
                        <p>{notification.content}</p>
                        {notification.link_url && <a href={notification.link_url}>Ver</a>}
                    </div>
                ))
            )}
        </div>
    );
};

export default NotificationsDropdown;
