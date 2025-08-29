import React from 'react';
import './Notification.css';

export default function Notification({ message, type = 'info', onClose, visible = false }) {
    if (!visible) return null;

    return (
        <div className={`notification ${type}`}>
            <div className="notification-content">
                <span className="notification-message">{message}</span>
                <button className="notification-close" onClick={onClose}>
                    ×
                </button>
            </div>
        </div>
    );
}
