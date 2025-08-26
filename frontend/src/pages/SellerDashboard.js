// frontend/src/pages/SellerDashboard.js
import React, { useEffect, useState } from 'react';
import { getMyApartments, getMyApartmentStats, getIncomingBookings, setBookingStatus } from '../services/api';
import ApartmentCard from '../components/ApartmentCard';
import './BuyerDashboard.css';
import { Link } from 'react-router-dom';

export default function SellerDashboard() {
    const [mine, setMine] = useState([]);
    const [stats, setStats] = useState([]);
    const [loading, setLoading] = useState(true);
    const [incoming, setIncoming] = useState([]);
    const [busyId, setBusyId] = useState(null);

    useEffect(() => {
        (async () => {
            try {
                const [a, s, inc] = await Promise.all([
                    getMyApartments(),
                    getMyApartmentStats(),
                    getIncomingBookings(),
                ]);
                setMine(a.data);
                setStats(s.data); // [{_id,title,views,favorites,reviews}]
                setIncoming(inc.data || []);
            } finally {
                setLoading(false);
            }
        })();
    }, []);

    const byId = Object.fromEntries(stats.map(s => [s._id || s.id, s]));

    if (loading) return <div className="container"><p>Loading…</p></div>;

    return (
        <div className="container">
            <h1>Seller Dashboard</h1>

            <div className="seller-toolbar">
                <Link to="/add-apartment" className="btn primary">Add New Apartment</Link>
                <Link to="/messages" className="btn" style={{ marginLeft: 8 }}>Messages</Link>
            </div>

            <h2 style={{ marginTop: '1.25rem' }}>My Listings</h2>
            <div className="apartment-list">
                {mine.map((a) => {
                    const s = byId[a._id] || {};
                    return (
                        <div key={a._id} className="seller-row">
                            <ApartmentCard apartment={a} />
                            <div className="seller-side">
                                <div className="mini-stats">
                                    <div><b>Views:</b> {s.views ?? a.views ?? 0}</div>
                                    <div><b>Favorites:</b> {s.favorites ?? 0}</div>
                                    <div><b>Reviews:</b> {s.reviews ?? a.ratingsCount ?? 0}</div>
                                </div>
                                {/* If you add edit page later, swap '#' with /apartments/:id/edit */}
                                <Link className="btn ghost" to={`/apartments/${a._id}`}>Open</Link>
                            </div>
                        </div>
                    );
                })}
                {mine.length === 0 && <p>You haven’t added any listings yet.</p>}
            </div>

            <h2 style={{ marginTop: '2rem' }}>Viewing Requests</h2>
            <ul className="booking-list">
                {incoming.map((bk) => (
                    <li key={bk._id} className="booking-row">
                        <div><b>{bk.apartment?.title || 'Apartment'}</b></div>
                        <div>{bk.startsAt ? new Date(bk.startsAt).toLocaleString() : '—'}</div>
                        <div className={`status ${bk.status || 'pending'}`}>{bk.status || 'pending'}</div>
                        <div className="actions" style={{ display: 'flex', gap: 8 }}>
                            <button
                                className="btn ghost"
                                disabled={busyId === bk._id}
                                onClick={async () => {
                                    setBusyId(bk._id);
                                    try {
                                        const { data } = await setBookingStatus(bk._id, 'approved');
                                        setIncoming(list => list.map(x => x._id === bk._id ? data : x));
                                    } finally {
                                        setBusyId(null);
                                    }
                                }}
                            >Approve</button>
                            <button
                                className="btn ghost"
                                disabled={busyId === bk._id}
                                onClick={async () => {
                                    setBusyId(bk._id);
                                    try {
                                        const { data } = await setBookingStatus(bk._id, 'declined');
                                        setIncoming(list => list.map(x => x._id === bk._id ? data : x));
                                    } finally {
                                        setBusyId(null);
                                    }
                                }}
                            >Decline</button>
                            <button
                                className="btn ghost"
                                disabled={busyId === bk._id}
                                onClick={async () => {
                                    setBusyId(bk._id);
                                    try {
                                        const { data } = await setBookingStatus(bk._id, 'pending');
                                        setIncoming(list => list.map(x => x._id === bk._id ? data : x));
                                    } finally {
                                        setBusyId(null);
                                    }
                                }}
                            >Mark Pending</button>
                        </div>
                    </li>
                ))}
                {incoming.length === 0 && <p>No viewing requests yet.</p>}
            </ul>
        </div>
    );
}
