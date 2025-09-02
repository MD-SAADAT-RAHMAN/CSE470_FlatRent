// frontend/src/pages/BuyerDashboard.js
import React, { useEffect, useState } from 'react';
import { getMyFavorites, getMyReviews, getMyViewingBookings, getMyRentalBookings, cancelBooking, getBookingConfirmation } from '../services/api';
import ApartmentCard from '../components/ApartmentCard';
import Notification from '../components/Notification';
import './BuyerDashboard.css';

export default function BuyerDashboard() {
    const [favs, setFavs] = useState([]);
    const [reviews, setReviews] = useState([]);
    const [viewingBookings, setViewingBookings] = useState([]);
    const [rentalBookings, setRentalBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedBooking, setSelectedBooking] = useState(null);
    const [showConfirmation, setShowConfirmation] = useState(false);
    const [notification, setNotification] = useState({ visible: false, message: '', type: 'info' });
    const [showCancelConfirm, setShowCancelConfirm] = useState(false);
    const [pendingCancel, setPendingCancel] = useState({ id: null, type: null });

    useEffect(() => {
        (async () => {
            try {
                const [f, r, v, rent] = await Promise.all([
                    getMyFavorites(),
                    getMyReviews(),
                    getMyViewingBookings(),
                    getMyRentalBookings()
                ]);
                // Filter out fully out-of-stock apartments from favorites view
                const normalizedFavs = (f.data || []).filter(apt => {
                    const rentalUnits = typeof apt.availableRentalUnits === 'number' ? apt.availableRentalUnits : (apt.unitsAvailable ?? 0);
                    const hasViewing = (apt.viewingSlots ?? 0) > 0;
                    return rentalUnits > 0 || hasViewing; // show if rentable or viewable
                });
                setFavs(normalizedFavs);
                setReviews(r.data || []);
                setViewingBookings(v.data || []);
                setRentalBookings(rent.data || []);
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

    const requestCancelBooking = (bookingId, bookingType) => {
        setPendingCancel({ id: bookingId, type: bookingType });
        setShowCancelConfirm(true);
    };

    const confirmCancelBooking = async () => {
        const { id: bookingId, type: bookingType } = pendingCancel;
        if (!bookingId) return;
        try {
            await cancelBooking(bookingId);
            // Optimistically remove from UI
            if (bookingType === 'viewing') {
                setViewingBookings(prev => prev.filter(b => b._id !== bookingId));
            } else {
                setRentalBookings(prev => prev.filter(b => b._id !== bookingId));
            }
            showNotification('Booking cancelled successfully', 'success');
        } catch (error) {
            const errorMessage = error.response?.data?.message || 'Error cancelling booking';
            // If the error is about status, it might already be canceled - refresh the data
            if (errorMessage.includes('status') || errorMessage.includes('cancel')) {
                // Refresh the bookings to get the current state
                try {
                    const [viewingRes, rentalRes] = await Promise.all([
                        getMyViewingBookings(),
                        getMyRentalBookings()
                    ]);
                    setViewingBookings(viewingRes.data || []);
                    setRentalBookings(rentalRes.data || []);
                    showNotification('Booking status updated', 'info');
                } catch (refreshError) {
                    showNotification(errorMessage, 'error');
                }
            } else {
                showNotification(errorMessage, 'error');
            }
        } finally {
            setShowCancelConfirm(false);
            setPendingCancel({ id: null, type: null });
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

    const formatBookingDate = (booking) => {
        if (booking.bookingType === 'viewing') {
            return booking.viewingDate ? new Date(booking.viewingDate).toLocaleDateString() : '—';
        } else {
            return booking.moveInDate ? new Date(booking.moveInDate).toLocaleDateString() : '—';
        }
    };

    const formatBookingTime = (booking) => {
        if (booking.bookingType === 'viewing') {
            return booking.viewingDate ? new Date(booking.viewingDate).toLocaleTimeString() : '—';
        } else {
            return '—';
        }
    };

    const formatBookingDetails = (booking) => {
        if (booking.bookingType === 'viewing') {
            return {
                date: formatBookingDate(booking),
                time: formatBookingTime(booking),
                duration: booking.viewingDuration ? `${booking.viewingDuration} hour(s)` : '—',
                note: booking.viewingNote
            };
        } else {
            return {
                date: formatBookingDate(booking),
                time: '—',
                duration: booking.leaseDuration ? `${booking.leaseDuration} months` : '—',
                note: booking.rentalNote
            };
        }
    };

    const getStatusColor = (status) => {
        const colors = {
            'pending': 'var(--warning)',
            'approved': 'var(--success)',
            'declined': 'var(--error)',
            'canceled': 'var(--ink-400)'
        };
        return colors[status] || colors.pending;
    };

    const handlePrintConfirmation = () => {
        if (!selectedBooking) return;

        const printWindow = window.open('', '_blank');
        printWindow.document.write(`
            <html>
                <head>
                    <title>Booking Confirmation - ${selectedBooking._id}</title>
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
                        .booking-type { padding: 5px 10px; border-radius: 4px; color: white; font-weight: bold; }
                        .booking-type.viewing { background: #3b82f6; }
                        .booking-type.rental { background: #10b981; }
                    </style>
                </head>
                <body>
                    <div class="header">
                        <h1>Booking Confirmation</h1>
                        <p>Reference: ${selectedBooking._id}</p>
                    </div>
                    
                    <div class="booking-details">
                        <h2>Booking Information</h2>
                        <p><strong>Type:</strong> <span class="booking-type ${selectedBooking.bookingType}">${selectedBooking.bookingType}</span></p>
                        <p><strong>Status:</strong> <span class="status ${selectedBooking.status}">${selectedBooking.status}</span></p>
                        ${selectedBooking.bookingType === 'viewing' ? `
                            <p><strong>Viewing Date:</strong> ${selectedBooking.viewingDate ? new Date(selectedBooking.viewingDate).toLocaleDateString() : '—'}</p>
                            <p><strong>Viewing Time:</strong> ${selectedBooking.viewingDate ? new Date(selectedBooking.viewingDate).toLocaleTimeString() : '—'}</p>
                            <p><strong>Duration:</strong> ${selectedBooking.viewingDuration} hour(s)</p>
                            ${selectedBooking.viewingNote ? `<p><strong>Note:</strong> ${selectedBooking.viewingNote}</p>` : ''}
                        ` : `
                            <p><strong>Move-in Date:</strong> ${selectedBooking.moveInDate ? new Date(selectedBooking.moveInDate).toLocaleDateString() : '—'}</p>
                            <p><strong>Lease Duration:</strong> ${selectedBooking.leaseDuration} months</p>
                            ${selectedBooking.unitNumber ? `<p><strong>Unit Number:</strong> ${selectedBooking.unitNumber}</p>` : ''}
                            ${selectedBooking.monthlyRent ? `<p><strong>Monthly Rent:</strong> ৳${selectedBooking.monthlyRent}</p>` : ''}
                            ${selectedBooking.depositAmount ? `<p><strong>Deposit:</strong> ৳${selectedBooking.depositAmount}</p>` : ''}
                            ${selectedBooking.rentalNote ? `<p><strong>Note:</strong> ${selectedBooking.rentalNote}</p>` : ''}
                        `}
                    </div>
                    
                    <div class="apartment-details">
                        <h2>Apartment Details</h2>
                        <p><strong>Title:</strong> ${selectedBooking.apartment?.title}</p>
                        <p><strong>Location:</strong> ${selectedBooking.apartment?.location}</p>
                        <p><strong>Rent:</strong> ৳${selectedBooking.apartment?.rent}/month</p>
                    </div>
                    
                    <div class="contact-details">
                        <h2>Contact Information</h2>
                        <p><strong>Seller:</strong> ${selectedBooking.seller?.name} (${selectedBooking.seller?.email})</p>
                        <p><strong>Your Contact:</strong> ${selectedBooking.buyer?.name} (${selectedBooking.buyer?.email})</p>
                    </div>
                    
                    <div class="footer">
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
        <div className="buyer-dashboard container">
            <Notification {...notification} />

            <h1>Buyer Dashboard</h1>

            <h2>My Favorites</h2>
            <div className="favorites-grid">
                {favs.map(fav => (
                    <ApartmentCard key={fav._id} apartment={fav} />
                ))}
                {favs.length === 0 && <p>No favorites yet.</p>}
            </div>

            <h2>My Viewing Bookings</h2>
            <div className="bookings-grid">
                {viewingBookings.map(bk => {
                    const details = formatBookingDetails(bk);
                    return (
                        <div key={bk._id} className="booking-card viewing-booking">
                            <div className="booking-header">
                                <h3>{bk.apartment?.title || 'Apartment'}</h3>
                                <span className="booking-type-badge viewing">Viewing</span>
                                <span
                                    className="status-badge"
                                // style={{ backgroundColor: getStatusColor(bk.status) }}
                                >
                                    {bk.status || 'pending'}
                                </span>
                            </div>

                            <div className="booking-details">
                                <p><strong>Date:</strong> {details.date}</p>
                                <p><strong>Time:</strong> {details.time}</p>
                                <p><strong>Duration:</strong> {details.duration}</p>
                                <p><strong>Location:</strong> {bk.apartment?.location || '—'}</p>
                                <p><strong>Rent:</strong> ৳{bk.apartment?.rent || '—'}/month</p>
                                {details.note && <p><strong>Note:</strong> {details.note}</p>}
                            </div>

                            <div className="booking-actions">
                                <button
                                    className="btn secondary"
                                    onClick={() => handleViewConfirmation(bk._id)}
                                >
                                    View Confirmation
                                </button>

                                {['pending', 'approved'].includes(bk.status) && (
                                    <button
                                        className="btn danger"
                                        onClick={() => requestCancelBooking(bk._id, 'viewing')}
                                    >
                                        Cancel Booking
                                    </button>
                                )}
                            </div>
                        </div>
                    );
                })}
                {viewingBookings.length === 0 && <p>No viewing bookings yet.</p>}
            </div>

            <h2>My Rental Applications</h2>
            <div className="bookings-grid">
                {rentalBookings.map(bk => {
                    const details = formatBookingDetails(bk);
                    return (
                        <div key={bk._id} className="booking-card rental-booking">
                            <div className="booking-header">
                                <h3>{bk.apartment?.title || 'Apartment'}</h3>
                                <span className="booking-type-badge rental">Rental</span>
                                <span
                                    className="status-badge"
                                // style={{ backgroundColor: getStatusColor(bk.status) }}
                                >
                                    {bk.status || 'pending'}
                                </span>
                            </div>

                            <div className="booking-details">
                                <p><strong>Move-in Date:</strong> {details.date}</p>
                                <p><strong>Lease Duration:</strong> {details.duration}</p>
                                <p><strong>Unit Number:</strong> {bk.unitNumber || 'Any available'}</p>
                                <p><strong>Location:</strong> {bk.apartment?.location || '—'}</p>
                                <p><strong>Rent:</strong> ৳{bk.apartment?.rent || '—'}/month</p>
                                {bk.monthlyRent && <p><strong>Your Offer:</strong> ৳{bk.monthlyRent}/month</p>}
                                {bk.depositAmount && <p><strong>Deposit:</strong> ৳{bk.depositAmount}</p>}
                                {details.note && <p><strong>Note:</strong> {details.note}</p>}
                            </div>

                            <div className="booking-actions">
                                <button
                                    className="btn secondary"
                                    onClick={() => handleViewConfirmation(bk._id)}
                                >
                                    View Application
                                </button>

                                {['pending', 'approved'].includes(bk.status) && (
                                    <button
                                        className="btn danger"
                                        onClick={() => requestCancelBooking(bk._id, 'rental')}
                                    >
                                        Cancel Application
                                    </button>
                                )}
                            </div>
                        </div>
                    );
                })}
                {rentalBookings.length === 0 && <p>No rental applications yet.</p>}
            </div>

            <h2>My Reviews</h2>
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
                                <p className="reference">{selectedBooking._id}</p>
                            </div>

                            <div className="confirmation-section">
                                <h3>Apartment Details</h3>
                                <p><strong>Title:</strong> {selectedBooking.apartment?.title}</p>
                                <p><strong>Location:</strong> {selectedBooking.apartment?.location}</p>
                                <p><strong>Rent:</strong> ৳{selectedBooking.apartment?.rent}/month</p>
                            </div>

                            <div className="confirmation-section">
                                <h3>Booking Details</h3>
                                <p><strong>Type:</strong> <span className="booking-type-badge {selectedBooking.bookingType}">{selectedBooking.bookingType}</span></p>
                                <p><strong>Status:</strong> <span className="status" style={{ backgroundColor: getStatusColor(selectedBooking.status) }}>{selectedBooking.status}</span></p>
                                {selectedBooking.bookingType === 'viewing' ? (
                                    <>
                                        <p><strong>Viewing Date:</strong> {selectedBooking.viewingDate ? new Date(selectedBooking.viewingDate).toLocaleDateString() : '—'}</p>
                                        <p><strong>Viewing Time:</strong> {selectedBooking.viewingDate ? new Date(selectedBooking.viewingDate).toLocaleTimeString() : '—'}</p>
                                        <p><strong>Duration:</strong> {selectedBooking.viewingDuration} hour(s)</p>
                                        {selectedBooking.viewingNote && <p><strong>Note:</strong> {selectedBooking.viewingNote}</p>}
                                    </>
                                ) : (
                                    <>
                                        <p><strong>Move-in Date:</strong> {selectedBooking.moveInDate ? new Date(selectedBooking.moveInDate).toLocaleDateString() : '—'}</p>
                                        <p><strong>Lease Duration:</strong> {selectedBooking.leaseDuration} months</p>
                                        {selectedBooking.unitNumber && <p><strong>Unit Number:</strong> {selectedBooking.unitNumber}</p>}
                                        {selectedBooking.monthlyRent && <p><strong>Monthly Rent:</strong> ৳{selectedBooking.monthlyRent}</p>}
                                        {selectedBooking.depositAmount && <p><strong>Deposit:</strong> ৳{selectedBooking.depositAmount}</p>}
                                        {selectedBooking.rentalNote && <p><strong>Note:</strong> {selectedBooking.rentalNote}</p>}
                                    </>
                                )}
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
            {/* Cancel Confirmation Modal */}
            {showCancelConfirm && (
                <div className="modal-overlay" onClick={() => setShowCancelConfirm(false)}>
                    <div className="modal-content" onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>Cancel Confirmation</h2>
                            <button className="close-btn" onClick={() => setShowCancelConfirm(false)}>×</button>
                        </div>
                        <div className="modal-body">
                            <p>Are you sure you want to cancel this {pendingCancel.type === 'rental' ? 'application' : 'booking'}?</p>
                        </div>
                        <div className="modal-actions">
                            <button className="btn secondary" onClick={() => setShowCancelConfirm(false)}>Keep</button>
                            <button className="btn danger" onClick={confirmCancelBooking}>Cancel {pendingCancel.type === 'rental' ? 'Application' : 'Booking'}</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
