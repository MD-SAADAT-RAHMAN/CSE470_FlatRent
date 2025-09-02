// frontend/src/pages/Messages.js
import React, { useEffect, useState } from "react";
import { getMyThreads, getThreadMessages, sendThreadMessage, deleteThread } from "../services/api";
import Notification from "../components/Notification";
import './Messages.css';
import { useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Messages() {
    const { user } = useAuth();
    const [search] = useSearchParams();
    const [threads, setThreads] = useState([]);
    const [active, setActive] = useState(null);
    const [msgs, setMsgs] = useState([]);
    const [draft, setDraft] = useState("");
    const [loading, setLoading] = useState(true);
    const [sending, setSending] = useState(false);
    const [showActions, setShowActions] = useState(false);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const [notification, setNotification] = useState({ visible: false, message: '', type: 'info' });

    useEffect(() => {
        const load = async () => {
            setLoading(true);
            try {
                const r = await getMyThreads();
                const list = r.data || [];

                // Remove duplicate threads by _id
                const uniqueThreads = list.filter((thread, index, self) =>
                    index === self.findIndex(t => t._id === thread._id)
                );

                setThreads(uniqueThreads);
                const open = search.get('open');
                if (open) {
                    const t = list.find(x => x._id === open);
                    if (t) {
                        setActive(t);
                        const { data } = await getThreadMessages(t._id);
                        setMsgs(data);
                    }
                }
            } catch (error) {
                console.error('Error loading messages:', error);
            } finally {
                setLoading(false);
            }
        };
        load();
    }, [search]);

    const openThread = async (t) => {
        setActive(t);
        setShowActions(false);
        try {
            const { data } = await getThreadMessages(t._id);
            setMsgs(data);
        } catch (error) {
            console.error('Error loading thread messages:', error);
        }
    };

    const send = async () => {
        if (!draft.trim() || !active || sending) return;
        setSending(true);
        try {
            const { data } = await sendThreadMessage(active._id, { body: draft, to: active.seller || active.buyer });
            setMsgs(m => [...m, data]);
            setDraft("");
        } catch (error) {
            console.error('Error sending message:', error);
            showNotification('Error sending message. Please try again.', 'error');
        } finally {
            setSending(false);
        }
    };

    const deleteConversation = async () => {
        if (!active) return;

        try {
            // Remove from local state
            setThreads(prev => prev.filter(t => t._id !== active._id));
            setActive(null);
            setMsgs([]);
            setShowActions(false);
            setShowDeleteConfirm(false);

            // Persist per-user soft delete
            await deleteThread(active._id);

        } catch (error) {
            console.error('Error deleting conversation:', error);
            showNotification('Error deleting conversation. Please try again.', 'error');
        }
    };

    const confirmDelete = () => {
        setShowDeleteConfirm(true);
    };

    const showNotification = (message, type = 'info') => {
        setNotification({ visible: true, message, type });
        setTimeout(() => {
            setNotification(prev => ({ ...prev, visible: false }));
        }, 5000);
    };

    // removed unused recipient/recipName to satisfy eslint

    if (loading) {
        return (
            <div className="messages-container">
                <div className="messages-header">
                    <h1>Messages</h1>
                </div>
                <div className="messages-layout">
                    <div className="threads-panel">
                        <div className="threads-header">
                            <h3>Conversations</h3>
                        </div>
                        <div className="threads-list">
                            <p>Loading messages...</p>
                        </div>
                    </div>
                    <div className="messages-panel">
                        <div className="no-conversation">
                            <div className="no-conversation-icon">💬</div>
                            <h3>Loading...</h3>
                            <p>Please wait while we load your messages</p>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="messages-container">
            <Notification
                visible={notification.visible}
                message={notification.message}
                type={notification.type}
                onClose={() => setNotification({ ...notification, visible: false })}
            />
            <div className="messages-header">
                <h1>Messages</h1>
                <div className="messages-stats">
                    <span className="stat-item">
                        <span className="stat-number">{threads.length}</span>
                        <span className="stat-label">Conversations</span>
                    </span>
                </div>
            </div>

            <div className="messages-layout">
                {/* Threads List */}
                <div className="threads-panel">
                    <div className="threads-header">
                        <h3>Conversations</h3>
                        {threads.length === 0 && (
                            <div className="empty-state">
                                <div className="empty-icon">💬</div>
                                <p>No conversations yet</p>
                                <small>Start messaging sellers or buyers to see conversations here</small>
                            </div>
                        )}
                    </div>

                    <div className="threads-list">
                        {threads.map((thread) => {
                            const isActive = active?._id === thread._id;
                            const lastMsg = thread.lastMsg || 'No messages yet';
                            const lastMsgTime = thread.lastMsgAt ? new Date(thread.lastMsgAt).toLocaleString() : '';

                            return (
                                <div
                                    key={thread._id}
                                    className={`thread-item ${isActive ? 'active' : ''}`}
                                    onClick={() => openThread(thread)}
                                >
                                    <div className="thread-avatar">
                                        <span className="avatar-text">
                                            {thread.type === 'admin'
                                                ? (user?.role === 'admin' ? 'U' : 'A')
                                                : (thread.apartment?.title || 'A').slice(0, 1).toUpperCase()
                                            }
                                        </span>
                                    </div>

                                    <div className="thread-content">
                                        <div className="thread-header">
                                            <h4 className="thread-title">
                                                {thread.type === 'admin'
                                                    ? (user?.role === 'admin'
                                                        ? `${thread.buyer?.name || thread.seller?.name || 'User'}`
                                                        : 'Admin Support')
                                                    : (thread.apartment?.title || 'Apartment')
                                                }
                                            </h4>
                                            {lastMsgTime && (
                                                <span className="thread-time">{lastMsgTime}</span>
                                            )}
                                        </div>

                                        <p className="thread-preview">{lastMsg}</p>

                                        <div className="thread-meta">
                                            {thread.type === 'admin' ? (
                                                <span className="thread-admin">
                                                    {user?.role === 'admin'
                                                        ? `${thread.buyer?.email || thread.seller?.email || 'User'}`
                                                        : 'Get help from our support team'
                                                    }
                                                </span>
                                            ) : (
                                                <>
                                                    <span className="thread-location">{thread.apartment?.location || 'Unknown location'}</span>
                                                    <span className="thread-price">৳{thread.apartment?.rent || '0'}/month</span>
                                                    <span className="thread-recipient">
                                                        {user?.role === 'buyer'
                                                            ? `Seller: ${thread.seller?.name || thread.seller?.email || 'Unknown'}`
                                                            : `Buyer: ${thread.buyer?.name || thread.buyer?.email || 'Unknown'}`
                                                        }
                                                    </span>
                                                </>
                                            )}
                                        </div>
                                    </div>

                                    {isActive && <div className="active-indicator"></div>}
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Messages Panel */}
                <div className="messages-panel">
                    {active ? (
                        <>
                            <div className="messages-header">
                                <div className="conversation-info">
                                    <h3>
                                        {active.type === 'admin'
                                            ? (user?.role === 'admin'
                                                ? `${active.buyer?.name || active.seller?.name || 'User'}`
                                                : 'Admin Support')
                                            : (active.apartment?.title || 'Apartment')
                                        }
                                    </h3>
                                    <p className="conversation-subtitle">
                                        {active.type === 'admin'
                                            ? (user?.role === 'admin'
                                                ? `${active.buyer?.email || active.seller?.email || 'User'}`
                                                : 'Get help from our support team')
                                            : `${active.apartment?.location} • ৳${active.apartment?.rent}/month`
                                        }
                                    </p>
                                </div>
                                <div className="conversation-actions">
                                    <div className="actions-dropdown">
                                        <button
                                            className="btn-icon"
                                            title="More options"
                                            onClick={() => setShowActions(!showActions)}
                                        >
                                            <span>⋯</span>
                                        </button>
                                        {showActions && (
                                            <div className="actions-menu">
                                                <button
                                                    className="action-item delete-action"
                                                    onClick={confirmDelete}
                                                >
                                                    <span className="action-icon">🗑️</span>
                                                    Delete Conversation
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>

                            <div className="messages-list">
                                {msgs.length === 0 ? (
                                    <div className="empty-messages">
                                        <div className="empty-icon">💬</div>
                                        <p>No messages yet</p>
                                        <small>Start the conversation by sending a message</small>
                                    </div>
                                ) : (
                                    msgs.map((msg, index) => {
                                        const isOwn = msg.from?._id === user?._id || msg.from === user?._id;
                                        const msgTime = msg.createdAt ? new Date(msg.createdAt).toLocaleTimeString() : '';

                                        return (
                                            <div
                                                key={msg._id || index}
                                                className={`message-item ${isOwn ? 'own' : 'other'}`}
                                            >
                                                <div className="message-bubble">
                                                    <p className="message-text">{msg.body}</p>
                                                    <span className="message-time">{msgTime}</span>
                                                </div>
                                            </div>
                                        );
                                    })
                                )}
                            </div>

                            <div className="message-input-container">
                                <div className="message-input-wrapper">
                                    <textarea
                                        className="message-input"
                                        placeholder="Type your message..."
                                        value={draft}
                                        onChange={(e) => setDraft(e.target.value)}
                                        onKeyPress={(e) => {
                                            if (e.key === 'Enter' && !e.shiftKey) {
                                                e.preventDefault();
                                                send();
                                            }
                                        }}
                                        rows="1"
                                    />
                                    <button
                                        className="send-button"
                                        onClick={send}
                                        disabled={!draft.trim() || sending}
                                    >
                                        {sending ? (
                                            <div className="send-spinner"></div>
                                        ) : (
                                            <span>➤</span>
                                        )}
                                    </button>
                                </div>
                            </div>
                        </>
                    ) : (
                        <div className="no-conversation">
                            <div className="no-conversation-icon">💬</div>
                            <h3>Select a conversation</h3>
                            <p>Choose a conversation from the list to start messaging</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Delete Confirmation Modal */}
            {showDeleteConfirm && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <div className="modal-header">
                            <h3>Delete Conversation</h3>
                        </div>
                        <div className="modal-body">
                            <p>Are you sure you want to delete this conversation? This action cannot be undone.</p>
                        </div>
                        <div className="modal-actions">
                            <button
                                className="btn secondary"
                                onClick={() => setShowDeleteConfirm(false)}
                            >
                                Cancel
                            </button>
                            <button
                                className="btn danger"
                                onClick={deleteConversation}
                            >
                                Delete Conversation
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
