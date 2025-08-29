// frontend/src/pages/AdminDashboard.js
import React, { useEffect, useState } from 'react';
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
} from '../services/api';
import ApartmentCard from '../components/ApartmentCard';
import './AdminDashboard.css';
import api from '../services/api';

export default function AdminDashboard() {
    const [metrics, setMetrics] = useState(null);
    const [recent, setRecent] = useState([]);
    const [pending, setPending] = useState([]);
    const [loading, setLoading] = useState(true);
    const [flags, setFlags] = useState([]);
    const [actBusy, setActBusy] = useState(null); // apartment id while toggling

    useEffect(() => {
        (async () => {
            try {
                const [m, r, p, f] = await Promise.all([
                    getAdminMetrics(),
                    getAdminRecentApartments(),
                    getPendingApartments(),
                    getFlags().catch(() => ({ data: [] })),
                ]);
                setMetrics(m.data);
                setRecent(r.data);
                setPending(p.data);
                setFlags(f.data || []);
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

            <h2 style={{ marginTop: '2rem' }}>Pending Approvals ({pending.length})</h2>
            <div className="admin-apartments">
                {pending.map((a) => (
                    <div key={a._id} className="admin-row">
                        <ApartmentCard forceReveal apartment={{ ...a, tag: 'PENDING' }} />
                        <div className="admin-actions">
                            <span className="badge" style={{ position: 'static', background: '#f59e0b' }}>Status: {a.status}</span>
                            <button className="btn success" onClick={async () => {
                                await setApartmentStatus(a._id, 'approved');
                                setPending(list => list.filter(x => x._id !== a._id));
                                setRecent(list => [a, ...list]);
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
            <div className="admin-apartments">
                {recent.map((a) => (
                    <div key={a._id} className="admin-row">
                        <ApartmentCard forceReveal apartment={{ ...a, tag: a.isFeatured ? 'FEATURED' : undefined }} />
                        <div className="admin-actions">
                            <span className="badge" style={{ position: 'static', background: '#374151' }}>Status: {a.status || '—'}</span>
                            <button
                                className="btn"
                                disabled={actBusy === a._id}
                                onClick={() => toggleFeatured(a)}
                            >
                                {a.isFeatured ? 'Unfeature' : 'Feature'}
                            </button>
                            {a.status === 'pending' && (
                                <>
                                    <button className="btn success" onClick={async () => {
                                        await setApartmentStatus(a._id, 'approved');
                                        setRecent(list => list.map(x => x._id === a._id ? { ...x, status: 'approved', visible: true } : x));
                                    }}>Approve</button>
                                    <button className="btn danger" onClick={async () => {
                                        await setApartmentStatus(a._id, 'rejected');
                                        setRecent(list => list.map(x => x._id === a._id ? { ...x, status: 'rejected' } : x));
                                    }}>Reject</button>
                                </>
                            )}
                        </div>
                    </div>
                ))}
                {recent.length === 0 && <p>No apartments yet.</p>}
            </div>

            <h2 style={{ marginTop: '2rem' }}>Flags</h2>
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
        </div>
    );
}
