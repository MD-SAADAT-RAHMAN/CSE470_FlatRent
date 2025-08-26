// frontend/src/pages/SellerDashboard.js
import React, { useEffect, useState } from 'react';
import { getMyApartments, getMyApartmentStats } from '../services/api';
import ApartmentCard from '../components/ApartmentCard';
import { Link } from 'react-router-dom';

export default function SellerDashboard() {
    const [mine, setMine] = useState([]);
    const [stats, setStats] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        (async () => {
            try {
                const [a, s] = await Promise.all([getMyApartments(), getMyApartmentStats()]);
                setMine(a.data);
                setStats(s.data); // [{_id,title,views,favorites,reviews}]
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
        </div>
    );
}
