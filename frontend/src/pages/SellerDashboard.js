// frontend/src/pages/SellerDashboard.js
import React, { useEffect, useState } from 'react';
import { getMyApartments, getMyApartmentStats, getIncomingBookings, setBookingStatus, updateStockAvailability } from '../services/api';
import ApartmentCard from '../components/ApartmentCard';
import './BuyerDashboard.css';
import { Link } from 'react-router-dom';

export default function SellerDashboard() {
    const [mine, setMine] = useState([]);
    const [stats, setStats] = useState([]);
    const [loading, setLoading] = useState(true);
    const [incoming, setIncoming] = useState([]);
    const [busyId, setBusyId] = useState(null);
    const [stockBusyId, setStockBusyId] = useState(null);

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

    const handleUpdateStock = async (apartmentId, newStock) => {
        setStockBusyId(apartmentId);
        try {
            await updateStockAvailability(apartmentId, newStock);
            // Update local state
            setMine(prev => prev.map(apt =>
                apt._id === apartmentId
                    ? { ...apt, unitsAvailable: newStock }
                    : apt
            ));
            alert('Stock availability updated successfully!');
        } catch (error) {
            alert(error.response?.data?.message || 'Error updating stock availability');
        } finally {
            setStockBusyId(null);
        }
    };

    const handleBookingStatusChange = async (bookingId, newStatus) => {
        setBusyId(bookingId);
        try {
            await setBookingStatus(bookingId, newStatus);
            setIncoming(prev => prev.map(b =>
                b._id === bookingId
                    ? { ...b, status: newStatus }
                    : b
            ));
            alert(`Booking ${newStatus} successfully!`);
        } catch (error) {
            alert(error.response?.data?.message || `Error ${newStatus} booking`);
        } finally {
            setBusyId(null);
        }
    };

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
                                    <div><b>Stock:</b> {a.unitsAvailable ?? 1} units</div>
                                </div>

                                {/* Stock Management */}
                                <div className="stock-management">
                                    <label>Update Stock:</label>
                                    <div className="stock-controls">
                                        <input
                                            type="number"
                                            min="0"
                                            value={a.unitsAvailable ?? 1}
                                            onChange={(e) => {
                                                const newValue = parseInt(e.target.value) || 0;
                                                setMine(prev => prev.map(apt =>
                                                    apt._id === a._id
                                                        ? { ...apt, unitsAvailable: newValue }
                                                        : apt
                                                ));
                                            }}
                                            disabled={stockBusyId === a._id}
                                            style={{ width: '60px', marginRight: '8px' }}
                                        />
                                        <button
                                            className="btn small"
                                            onClick={() => handleUpdateStock(a._id, a.unitsAvailable)}
                                            disabled={stockBusyId === a._id}
                                        >
                                            {stockBusyId === a._id ? 'Updating...' : 'Update'}
                                        </button>
                                    </div>
                                </div>

                                {/* If you add edit page later, swap '#' with /apartments/:id/edit */}
                                <Link className="btn ghost" to={`/apartments/${a._id}`}>Open</Link>
                            </div>
                        </div>
                    );
                })}
                {mine.length === 0 && <p>You haven't added any listings yet.</p>}
            </div>

            <h2 style={{ marginTop: '2rem' }}>Viewing Requests</h2>
            <div className="bookings-container">
                {incoming.map((bk) => (
                    <div key={bk._id} className="booking-card">
                        <div className="booking-header">
                            <h3>{bk.apartment?.title || 'Apartment'}</h3>
                            <span className={`status-badge ${bk.status || 'pending'}`}>
                                {bk.status || 'pending'}
                            </span>
                        </div>

                        <div className="booking-details">
                            <p><strong>Requested by:</strong> {bk.buyer?.name || bk.buyer?.email || 'Unknown'}</p>
                            <p><strong>Date:</strong> {bk.startsAt ? new Date(bk.startsAt).toLocaleDateString() : '—'}</p>
                            <p><strong>Time:</strong> {bk.startsAt ? new Date(bk.startsAt).toLocaleTimeString() : '—'}</p>
                            <p><strong>Location:</strong> {bk.apartment?.location || '—'}</p>
                            <p><strong>Rent:</strong> ${bk.apartment?.rent || '—'}/month</p>
                            {bk.note && <p><strong>Note:</strong> {bk.note}</p>}
                        </div>

                        <div className="booking-actions">
                            {/* Enhanced booking management - allow status changes */}
                            {bk.status === 'pending' && (
                                <>
                                    <button
                                        className="btn success"
                                        disabled={busyId === bk._id}
                                        onClick={() => handleBookingStatusChange(bk._id, 'approved')}
                                    >
                                        Approve
                                    </button>
                                    <button
                                        className="btn danger"
                                        disabled={busyId === bk._id}
                                        onClick={() => handleBookingStatusChange(bk._id, 'declined')}
                                    >
                                        Decline
                                    </button>
                                </>
                            )}

                            {bk.status === 'approved' && (
                                <>
                                    <span className="status-message success">✓ Approved</span>
                                    <button
                                        className="btn secondary"
                                        disabled={busyId === bk._id}
                                        onClick={() => handleBookingStatusChange(bk._id, 'pending')}
                                    >
                                        Mark Pending
                                    </button>
                                    <button
                                        className="btn danger"
                                        disabled={busyId === bk._id}
                                        onClick={() => handleBookingStatusChange(bk._id, 'declined')}
                                    >
                                        Decline
                                    </button>
                                </>
                            )}

                            {bk.status === 'declined' && (
                                <>
                                    <span className="status-message danger">✗ Declined</span>
                                    <button
                                        className="btn secondary"
                                        disabled={busyId === bk._id}
                                        onClick={() => handleBookingStatusChange(bk._id, 'pending')}
                                    >
                                        Mark Pending
                                    </button>
                                    <button
                                        className="btn success"
                                        disabled={busyId === bk._id}
                                        onClick={() => handleBookingStatusChange(bk._id, 'approved')}
                                    >
                                        Approve
                                    </button>
                                </>
                            )}
                        </div>
                    </div>
                ))}
                {incoming.length === 0 && <p>No viewing requests yet.</p>}
            </div>
        </div>
    );
}
