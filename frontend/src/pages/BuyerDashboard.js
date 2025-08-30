// frontend/src/pages/BuyerDashboard.js
import React, { useEffect, useState } from 'react';
import { getMyFavorites, getMyReviews, getMyBookings, cancelBooking, getBookingConfirmation } from '../services/api';
import ApartmentCard from '../components/ApartmentCard';
import Notification from '../components/Notification';
import './BuyerDashboard.css';

export default function BuyerDashboard() {
    const [favs, setFavs] = useState([]);
    const [reviews, setReviews] = useState([]);
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedBooking, setSelectedBooking] = useState(null);
    const [showConfirmation, setShowConfirmation] = useState(false);
    const [notification, setNotification] = useState({ visible: false, message: '', type: 'info' });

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

    const showNotification = (message, type = 'info') => {
        setNotification({ visible: true, message, type });
        setTimeout(() => {
            setNotification(prev => ({ ...prev, visible: false }));
        }, 5000);
    };

    const handleCancelBooking = async (bookingId) => {
        if (!window.confirm('Are you sure you want to cancel this booking?')) return;

        try {
            await cancelBooking(bookingId);
            setBookings(bookings.filter(b => b._id !== bookingId));
            showNotification('Booking cancelled successfully', 'success');
        } catch (error) {
            showNotification(error.response?.data?.message || 'Error cancelling booking', 'error');
        }
    };

    const handleViewConfirmation = async (bookingId) => {
        try {
            const response = await getBookingConfirmation(bookingId);
            setSelectedBooking(response.data);
            setShowConfirmation(true);
        } catch (error) {
            showNotification('Error loading booking confirmation', 'error');
        }
    };

    const closeConfirmation = () => {
        setShowConfirmation(false);
        setSelectedBooking(null);
    };

    const handlePrintConfirmation = () => {
        if (!selectedBooking) return;

        const printWindow = window.open('', '_blank');
        printWindow.document.write(`
            <html>
                <head>
                    <title>Booking Confirmation - ${selectedBooking.bookingReference}</title>
                    <style>
                        body { font-family: Arial, sans-serif; margin: 20px; }
                        .header { text-align: center; border-bottom: 2px solid #333; padding-bottom: 20px; margin-bottom: 30px; }
                        .booking-details { margin-bottom: 30px; }
                        .apartment-details { margin-bottom: 30px; }
                        .contact-details { margin-bottom: 30px; }
                        .footer { margin-top: 50px; text-align: center; color: #666; }
                        .status { padding: 5px 10px; border-radius: 4px; color: white; font-weight: bold; }
                        .status.pending { background: #f59e0b; }
                        .status.approved { background: #10b981; }
                        .status.declined { background: #ef4444; }
                        .status.canceled { background: #6b7280; }
                    </style>
                </head>
                <body>
                    <div className="header">
                        <h1>Booking Confirmation</h1>
                        <p>Reference: ${selectedBooking.bookingReference}</p>
                    </div>
                    
                    <div className="booking-details">
                        <h2>Booking Information</h2>
                        <p><strong>Status:</strong> <span className="status ${selectedBooking.status}">${selectedBooking.status}</span></p>
                        <p><strong>Date:</strong> ${new Date(selectedBooking.startsAt).toLocaleDateString()}</p>
                        <p><strong>Time:</strong> ${new Date(selectedBooking.startsAt).toLocaleTimeString()}</p>
                        <p><strong>Type:</strong> ${selectedBooking.bookingType}</p>
                        ${selectedBooking.note ? `<p><strong>Note:</strong> ${selectedBooking.note}</p>` : ''}
                    </div>
                    
                    <div className="apartment-details">
                        <h2>Apartment Details</h2>
                        <p><strong>Title:</strong> ${selectedBooking.apartment?.title}</p>
                        <p><strong>Location:</strong> ${selectedBooking.apartment?.location}</p>
                                                    <p><strong>Rent:</strong> ৳{selectedBooking.apartment?.rent}/month</p>
                        <p><strong>Beds:</strong> ${selectedBooking.apartment?.beds}</p>
                        <p><strong>Baths:</strong> ${selectedBooking.apartment?.baths}</p>
                    </div>
                    
                    <div className="contact-details">
                        <h2>Contact Information</h2>
                        <p><strong>Seller:</strong> ${selectedBooking.seller?.name} (${selectedBooking.seller?.email})</p>
                        <p><strong>Your Contact:</strong> ${selectedBooking.buyer?.name} (${selectedBooking.buyer?.email})</p>
                    </div>
                    
                    <div className="footer">
                        <p>Thank you for using FlatFinder!</p>
                        <p>Generated on ${new Date().toLocaleString()}</p>
                    </div>
                </body>
            </html>
        `);
        printWindow.document.close();
        printWindow.print();
    };

    if (loading) return <div className="container"><p>Loading…</p></div>;

    return (
        <div className="container">
            <Notification
                visible={notification.visible}
                message={notification.message}
                type={notification.type}
                onClose={() => setNotification({ ...notification, visible: false })}
            />
            <h1>My Dashboard</h1>

            <h2 style={{ marginTop: '1rem' }}>My Favorites</h2>
            <div className="apartment-list">
                {favs.map(a => <ApartmentCard key={a._id} apartment={a} />)}
                {favs.length === 0 && <p>No favorites yet.</p>}
            </div>

            <h2 style={{ marginTop: '2rem' }}>My Bookings</h2>
            <div className="bookings-container">
                {bookings.map(bk => (
                    <div key={bk._id} className="booking-card">
                        <div className="booking-header">
                            <h3>{bk.apartment?.title || 'Apartment'}</h3>
                            <span className={`status-badge ${bk.status || 'pending'}`}>
                                {bk.status || 'pending'}
                            </span>
                        </div>

                        <div className="booking-details">
                            <p><strong>Date:</strong> {bk.startsAt ? new Date(bk.startsAt).toLocaleDateString() : '—'}</p>
                            <p><strong>Time:</strong> {bk.startsAt ? new Date(bk.startsAt).toLocaleTimeString() : '—'}</p>
                            <p><strong>Location:</strong> {bk.apartment?.location || '—'}</p>
                            <p><strong>Rent:</strong> ৳{bk.apartment?.rent || '—'}/month</p>
                            {bk.note && <p><strong>Note:</strong> {bk.note}</p>}
                        </div>

                        <div className="booking-actions">
                            <button
                                className="btn secondary"
                                onClick={() => handleViewConfirmation(bk._id)}
                            >
                                View Confirmation
                            </button>

                            {bk.canBeCancelled && (
                                <button
                                    className="btn danger"
                                    onClick={() => handleCancelBooking(bk._id)}
                                >
                                    Cancel Booking
                                </button>
                            )}
                        </div>
                    </div>
                ))}
                {bookings.length === 0 && <p>No bookings yet.</p>}
            </div>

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
                {reviews.length === 0 && <p>You haven't posted any reviews yet.</p>}
            </ul>

            {/* Booking Confirmation Modal */}
            {showConfirmation && selectedBooking && (
                <div className="modal-overlay" onClick={() => setShowConfirmation(false)}>
                    <div className="modal-content" onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>Booking Confirmation</h2>
                            <button
                                className="close-btn"
                                onClick={() => setShowConfirmation(false)}
                            >
                                ×
                            </button>
                        </div>

                        <div className="confirmation-details">
                            <div className="confirmation-section">
                                <h3>Booking Reference</h3>
                                <p className="reference">{selectedBooking.bookingReference}</p>
                            </div>

                            <div className="confirmation-section">
                                <h3>Apartment Details</h3>
                                <p><strong>Title:</strong> {selectedBooking.apartment?.title}</p>
                                <p><strong>Location:</strong> {selectedBooking.apartment?.location}</p>
                                <p><strong>Rent:</strong> ৳{selectedBooking.apartment?.rent}/month</p>
                            </div>

                            <div className="confirmation-section">
                                <h3>Booking Details</h3>
                                <p><strong>Date:</strong> {new Date(selectedBooking.startsAt).toLocaleDateString()}</p>
                                <p><strong>Time:</strong> {new Date(selectedBooking.startsAt).toLocaleTimeString()}</p>
                                <p><strong>Status:</strong> <span className={`status ${selectedBooking.status}`}>{selectedBooking.status}</span></p>
                                {selectedBooking.note && <p><strong>Note:</strong> {selectedBooking.note}</p>}
                            </div>

                            <div className="confirmation-section">
                                <h3>Contact Information</h3>
                                <p><strong>Seller:</strong> {selectedBooking.seller?.name} ({selectedBooking.seller?.email})</p>
                                <p><strong>Your Contact:</strong> {selectedBooking.buyer?.name} ({selectedBooking.buyer?.email})</p>
                            </div>
                        </div>

                        <div className="modal-actions">
                            <button className="btn primary" onClick={handlePrintConfirmation}>
                                Print Confirmation
                            </button>
                            <button className="btn secondary" onClick={() => setShowConfirmation(false)}>
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
