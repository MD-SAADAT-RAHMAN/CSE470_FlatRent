// frontend/src/pages/BuyerDashboard.js
import React, { useEffect, useState } from 'react';
import { getMyFavorites, getMyReviews, getMyBookings } from '../services/api';
import ApartmentCard from '../components/ApartmentCard';
import './BuyerDashboard.css';

export default function BuyerDashboard() {
    const [favs, setFavs] = useState([]);
    const [reviews, setReviews] = useState([]);
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        (async () => {
            try {
                const [f, r, b] = await Promise.all([
                    getMyFavorites(),
                    getMyReviews(),
                    getMyBookings()
                ]);
                setFavs(f.data || []);
                setReviews(r.data || []);
                setBookings(b.data || []);
            } finally {
                setLoading(false);
            }
        })();
    }, []);

    if (loading) return <div className="container"><p>Loading…</p></div>;

    return (
        <div className="container">
            <h1>My Dashboard</h1>

            <h2 style={{ marginTop: '1rem' }}>My Favorites</h2>
            <div className="apartment-list">
                {favs.map(a => <ApartmentCard key={a._id} apartment={a} />)}
                {favs.length === 0 && <p>No favorites yet.</p>}
            </div>

            <h2 style={{ marginTop: '2rem' }}>My Bookings</h2>
            <ul className="booking-list">
                {bookings.map(bk => (
                    <li key={bk._id} className="booking-row">
                        <div><b>{bk.apartment?.title || 'Apartment'}</b></div>
                        <div>{bk.startsAt ? new Date(bk.startsAt).toLocaleString() : '—'}</div>
                        <div className={`status ${bk.status || 'pending'}`}>{bk.status || 'pending'}</div>
                    </li>
                ))}
                {bookings.length === 0 && <p>No bookings yet.</p>}
            </ul>

            <h2 style={{ marginTop: '2rem' }}>My Reviews</h2>
            <ul className="review-list">
                {reviews.map(rv => (
                    <li key={rv._id} className="review-card">
                        <header className="review-head">
                            <strong>{rv.apartment?.title || 'Apartment'}</strong>
                            <span className="rating-pill">{rv.rating}/5</span>
                        </header>
                        <p className="review-body">{rv.comment}</p>
                        <footer className="review-foot">
                            <small>{rv.createdAt ? new Date(rv.createdAt).toLocaleString() : ''}</small>
                        </footer>
                    </li>
                ))}
                {reviews.length === 0 && <p>You haven’t posted any reviews yet.</p>}
            </ul>
        </div>
    );
}
