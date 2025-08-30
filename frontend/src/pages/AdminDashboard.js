// frontend/src/pages/AdminDashboard.js
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    getAdminMetrics,
    getAdminRecentApartments,
    getPendingApartments,
    featureApartment,
    unfeatureApartment,
    getFlags,
    setApartmentVisibility,
    setUserActive,
    setApartmentStatus,
    startAdminThread,
} from '../services/api';
import ApartmentCard from '../components/ApartmentCard';
import './AdminDashboard.css';
import api from '../services/api';

export default function AdminDashboard() {
    const navigate = useNavigate();
    const [metrics, setMetrics] = useState(null);
    const [recent, setRecent] = useState([]);
    const [pending, setPending] = useState([]);
    const [loading, setLoading] = useState(true);
    const [flags, setFlags] = useState([]);
    const [users, setUsers] = useState([]);
    const [reviews, setReviews] = useState([]);
    const [actBusy, setActBusy] = useState(null); // apartment id while toggling
    const [deleteConfirm, setDeleteConfirm] = useState({ visible: false, reviewId: null, reviewTitle: '' });

    useEffect(() => {
        (async () => {
            try {
                const [m, r, p, f, u, rev] = await Promise.all([
                    getAdminMetrics(),
                    getAdminRecentApartments(),
                    getPendingApartments(),
                    getFlags().catch(() => ({ data: [] })),
                    api.get('/admin/users').catch(() => ({ data: [] })),
                    api.get('/admin/reviews/recent').catch(() => ({ data: [] })),
                ]);
                setMetrics(m.data);
                setRecent(r.data);
                setPending(p.data);
                setFlags(f.data || []);
                setUsers(u.data || []);
                setReviews(rev.data || []);
            } finally {
                setLoading(false);
            }
        })();
    }, []);

    const toggleFeatured = async (apt) => {
        setActBusy(apt._id);
        try {
            const call = apt.isFeatured ? unfeatureApartment : featureApartment;
            const { data: updated } = await call(apt._id);
            setRecent((list) => list.map(a => a._id === apt._id ? updated : a));
        } catch (error) {
            // TODO: Replace with Notification component
            console.error('Error toggling featured status:', error.response?.data?.message || error.message);
        } finally {
            setActBusy(null);
        }
    };

    if (loading) return <div className="container"><p>Loading…</p></div>;

    return (
        <div className="container">
            <h1>Admin Dashboard</h1>

            {metrics && (
                <div className="stats-bar">
                    <div className="stat"><div className="stat-value">{metrics.users}</div><div className="stat-label">Users</div></div>
                    <div className="stat"><div className="stat-value">{metrics.apartments}</div><div className="stat-label">Apartments</div></div>
                    <div className="stat"><div className="stat-value">{metrics.reviews}</div><div className="stat-label">Reviews</div></div>
                    <div className="stat"><div className="stat-value">{metrics.favorites}</div><div className="stat-label">Favorites</div></div>
                </div>
            )}

            <h2 style={{ marginTop: '2rem' }}>Pending Approvals ({pending.length})</h2>
            <p style={{ color: '#6b7280', marginBottom: '1rem' }}>
                Review and approve new apartment listings before they become visible to buyers.
                Only approved apartments can be featured and shown to the public.
            </p>
            <div className="admin-apartments">
                {pending.map((a) => (
                    <div key={a._id} className="admin-row">
                        <ApartmentCard forceReveal apartment={{ ...a, tag: 'PENDING' }} />
                        <div className="admin-actions">
                            <span className="badge" style={{ position: 'static', background: '#f59e0b' }}>Status: {a.status}</span>
                            <button className="btn success" onClick={async () => {
                                await setApartmentStatus(a._id, 'approved');
                                const approvedApartment = { ...a, status: 'approved', visible: true };
                                setPending(list => list.filter(x => x._id !== a._id));
                                setRecent(list => [approvedApartment, ...list]);
                            }}>Approve</button>
                            <button className="btn danger" onClick={async () => {
                                await setApartmentStatus(a._id, 'rejected');
                                setPending(list => list.filter(x => x._id !== a._id));
                            }}>Reject</button>
                        </div>
                    </div>
                ))}
                {pending.length === 0 && <p>No pending apartments to approve.</p>}
            </div>

            <h2 style={{ marginTop: '2rem' }}>Recent Apartments</h2>
            <p style={{ color: '#6b7280', marginBottom: '1rem' }}>
                These are approved apartments that are visible to buyers. You can feature/unfeature them and manage their visibility.
            </p>
            <div className="admin-apartments">
                {recent.filter(a => a.status === 'approved').map((a) => (
                    <div key={a._id} className="admin-row">
                        <ApartmentCard forceReveal apartment={{ ...a, tag: a.isFeatured ? 'FEATURED' : undefined }} />
                        <div className="admin-actions">
                            <span className="badge" style={{ position: 'static', background: '#b5c99aff' }}>Status: {a.status || '—'}</span>
                            <button
                                className="btn"
                                disabled={actBusy === a._id}
                                onClick={() => toggleFeatured(a)}
                            >
                                {a.isFeatured ? 'Unfeature' : 'Feature'}
                            </button>
                        </div>
                    </div>
                ))}
                {recent.filter(a => a.status === 'approved').length === 0 && <p>No approved apartments yet.</p>}
            </div>

            <h2 style={{ marginTop: '2rem' }}>User Conversations</h2>
            <p style={{ color: '#6b7280', marginBottom: '1rem' }}>
                Start conversations with users to provide support or address concerns.
                Click on any user to begin messaging them.
            </p>
            <div className="admin-users-list">
                {users.map((user) => (
                    <div key={user._id} className="admin-user-card">
                        <div className="user-info">
                            <div className="user-avatar">
                                {user.name?.slice(0, 1).toUpperCase() || user.email?.slice(0, 1).toUpperCase() || '?'}
                            </div>
                            <div className="user-details">
                                <h4>{user.name || user.email}</h4>
                                <span className="user-role">{user.role}</span>
                                <span className="user-email">{user.email}</span>
                            </div>
                        </div>
                        <button
                            className="btn primary"
                            onClick={async () => {
                                try {
                                    const { data: thread } = await startAdminThread(user._id);
                                    navigate(`/messages?open=${thread._id}`);
                                } catch (error) {
                                    console.error('Error creating admin thread:', error);
                                    alert('Error starting conversation. Please try again.');
                                }
                            }}
                        >
                            Message User
                        </button>
                    </div>
                ))}
                {users.length === 0 && <p>No users found.</p>}
            </div>

            <h2 style={{ marginTop: '2rem' }}>Recent Reviews</h2>
            <p style={{ color: '#6b7280', marginBottom: '1rem' }}>
                Monitor and manage user reviews. You can delete inappropriate or spam reviews.
            </p>
            <div className="admin-reviews-list">
                {reviews.map((review) => (
                    <div key={review._id} className="admin-review-card">
                        <div className="review-header">
                            <div className="reviewer-info">
                                <span className="reviewer-name">{review.user?.name || review.user?.email || 'Anonymous'}</span>
                                <span className="review-rating">★ {review.rating}/5</span>
                            </div>
                            <span className="review-date">
                                {new Date(review.createdAt).toLocaleDateString()}
                            </span>
                        </div>
                        <div className="review-content">
                            <p className="review-text">{review.comment}</p>
                            <p className="review-apartment">Apartment: {review.apartment?.title || 'Unknown'}</p>
                        </div>
                        <div className="review-actions">
                            <button
                                className="btn danger"
                                onClick={() => setDeleteConfirm({
                                    visible: true,
                                    reviewId: review._id,
                                    reviewTitle: review.comment?.slice(0, 50) + '...' || 'this review'
                                })}
                            >
                                Delete Review
                            </button>
                        </div>
                    </div>
                ))}
                {reviews.length === 0 && <p>No reviews found.</p>}
            </div>

            <h2 style={{ marginTop: '2rem' }}>Flags</h2>
            <p style={{ color: '#6b7280', marginBottom: '1rem' }}>
                Flags are reports from users about inappropriate content, spam, or violations.
                Review and take action on flagged items to maintain platform quality.
            </p>
            <ul className="flags-list">
                {flags.map((fl) => (
                    <li key={fl._id} className="flag-row">
                        <div className="flag-main">
                            <b>{fl.kind}</b> — {fl.reason || 'No reason'}
                            <small style={{ marginLeft: 8 }}>{fl.createdAt ? new Date(fl.createdAt).toLocaleString() : ''}</small>
                        </div>
                        <div className="flag-actions">
                            {fl.kind === 'apartment' && (
                                <button className="btn" onClick={async () => {
                                    await setApartmentVisibility(fl.refId, false);
                                }}>Hide listing</button>
                            )}
                            <button className="btn ghost" onClick={async () => {
                                // basic: deactivate reporter; adjust if you store target user
                                if (fl.reporter) await setUserActive(fl.reporter, false);
                            }}>Deactivate user</button>
                            <button className="btn" onClick={async () => {
                                await api.post(`/admin/flags/${fl._id}/close`);
                                setFlags(list => list.filter(x => x._id !== fl._id));
                            }}>Close flag</button>
                        </div>
                    </li>
                ))}
                {flags.length === 0 && <p>No open flags.</p>}
            </ul>

            {/* Delete Confirmation Modal */}
            {deleteConfirm.visible && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <div className="modal-header">
                            <h3>Confirm Deletion</h3>
                            <button
                                className="close-btn"
                                onClick={() => setDeleteConfirm({ visible: false, reviewId: null, reviewTitle: '' })}
                            >
                                ×
                            </button>
                        </div>
                        <div className="modal-body">
                            <p>Are you sure you want to delete <strong>{deleteConfirm.reviewTitle}</strong>?</p>
                            <p>This action cannot be undone.</p>
                        </div>
                        <div className="modal-actions">
                            <button
                                className="btn secondary"
                                onClick={() => setDeleteConfirm({ visible: false, reviewId: null, reviewTitle: '' })}
                            >
                                Cancel
                            </button>
                            <button
                                className="btn danger"
                                onClick={async () => {
                                    try {
                                        await api.delete(`/admin/reviews/${deleteConfirm.reviewId}`);
                                        setReviews(prev => prev.filter(r => r._id !== deleteConfirm.reviewId));
                                        setDeleteConfirm({ visible: false, reviewId: null, reviewTitle: '' });
                                        // TODO: Replace with Notification component
                                        console.log('Review deleted successfully');
                                    } catch (error) {
                                        // TODO: Replace with Notification component
                                        console.error('Error deleting review:', error);
                                    }
                                }}
                            >
                                Delete Review
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
