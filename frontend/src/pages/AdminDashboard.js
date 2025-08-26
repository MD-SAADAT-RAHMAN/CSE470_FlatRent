// frontend/src/pages/AdminDashboard.js
import React, { useEffect, useState } from 'react';
import {
    getAdminMetrics,
    getAdminRecentApartments,
    featureApartment,
    unfeatureApartment
} from '../services/api';
import ApartmentCard from '../components/ApartmentCard';

export default function AdminDashboard() {
    const [metrics, setMetrics] = useState(null);
    const [recent, setRecent] = useState([]);
    const [loading, setLoading] = useState(true);
    const [actBusy, setActBusy] = useState(null); // apartment id while toggling

    useEffect(() => {
        (async () => {
            try {
                const [m, r] = await Promise.all([
                    getAdminMetrics(),
                    getAdminRecentApartments()
                ]);
                setMetrics(m.data);
                setRecent(r.data);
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

            <h2 style={{ marginTop: '2rem' }}>Recent Apartments</h2>
            <div className="apartment-list">
                {recent.map((a) => (
                    <div key={a._id} className="admin-row">
                        <ApartmentCard apartment={{ ...a, tag: a.isFeatured ? 'FEATURED' : undefined }} />
                        <div className="admin-actions">
                            <button
                                className="btn ghost"
                                disabled={actBusy === a._id}
                                onClick={() => toggleFeatured(a)}
                            >
                                {a.isFeatured ? 'Unfeature' : 'Feature'}
                            </button>
                        </div>
                    </div>
                ))}
                {recent.length === 0 && <p>No apartments yet.</p>}
            </div>
        </div>
    );
}
