// frontend/src/pages/SellerDashboard.js
import React, { useEffect, useState } from 'react';
import { getMyApartments, getMyApartmentStats, getIncomingViewingRequests, getIncomingRentalApplications, setBookingStatus, updateStockAvailability, hardDeleteBooking } from '../services/api';
import api from '../services/api';
import ApartmentCard from '../components/ApartmentCard';
import Notification from '../components/Notification';
import './SellerDashboard.css';
import { Link } from 'react-router-dom';

export default function SellerDashboard() {
    const [mine, setMine] = useState([]);
    const [stats, setStats] = useState([]);
    const [loading, setLoading] = useState(true);
    const [viewingRequests, setViewingRequests] = useState([]);
    const [rentalApplications, setRentalApplications] = useState([]);
    const [busyId, setBusyId] = useState(null);
    const [stockBusyId, setStockBusyId] = useState(null);
    const [notification, setNotification] = useState({ visible: false, message: '', type: 'info' });

    // Edit apartment modal state
    const [editingApartment, setEditingApartment] = useState(null);
    const [showEditModal, setShowEditModal] = useState(false);
    const [editForm, setEditForm] = useState({
        title: '',
        description: '',
        location: '',
        rent: '',
        beds: '',
        baths: '',
        size: '',
        availableRentalUnits: '',
        totalRentalUnits: '',
        viewingSlots: '',
        viewingHours: '',
        amenities: [],
        image: ''
    });

    const showNotification = (message, type = 'info') => {
        setNotification({ visible: true, message, type });
        setTimeout(() => {
            setNotification(prev => ({ ...prev, visible: false }));
        }, 5000);
    };

    useEffect(() => {
        (async () => {
            try {
                const [a, s, v, r] = await Promise.all([
                    getMyApartments(),
                    getMyApartmentStats(),
                    getIncomingViewingRequests(),
                    getIncomingRentalApplications()
                ]);
                setMine(a.data);
                setStats(s.data); // [{_id,title,views,favorites,reviews}]
                setViewingRequests(v.data || []);
                setRentalApplications(r.data || []);

                // Debug logging for incoming bookings
                console.log('Incoming viewing requests:', v.data);
                console.log('Incoming rental applications:', r.data);
                console.log('Apartment stats:', s.data);
                console.log('Stats by ID mapping:', Object.fromEntries(s.data.map(stat => [String(stat._id), stat])));

                // Debug: Check each apartment's stats
                s.data.forEach(stat => {
                    console.log(`Apartment ${stat._id} stats:`, {
                        title: stat.title,
                        favorites: stat.favorites,
                        reviews: stat.reviews
                    });
                });

                // Show notification for pending apartments
                const pendingCount = a.data.filter(apt => apt.status === 'pending').length;
                if (pendingCount > 0) {
                    showNotification(
                        `You have ${pendingCount} apartment${pendingCount > 1 ? 's' : ''} pending admin approval.`,
                        'warning'
                    );
                }
            } catch (error) {
                console.error('Error fetching dashboard data:', error);
                showNotification('Error loading dashboard data', 'error');
            } finally {
                setLoading(false);
            }
        })();
    }, []);

    const byId = Object.fromEntries(stats.map(s => [String(s._id || s.id), s]));

    const handleEditApartment = (apartment) => {
        setEditingApartment(apartment);
        setEditForm({
            title: apartment.title || '',
            description: apartment.description || '',
            location: apartment.location || '',
            rent: apartment.rent || '',
            beds: apartment.beds || '',
            baths: apartment.baths || '',
            size: apartment.size || '',
            availableRentalUnits: apartment.availableRentalUnits || 0,
            totalRentalUnits: apartment.totalRentalUnits || 1,
            viewingSlots: apartment.viewingSlots || 5,
            viewingHours: apartment.viewingHours || '9 AM - 6 PM',
            amenities: apartment.amenities || [],
            image: apartment.image || ''
        });
        setShowEditModal(true);
    };

    const handleImageChange = (e) => {
        setEditForm(prev => ({ ...prev, image: e.target.value }));
    };

    const handleSaveEdit = async () => {
        if (!editingApartment) return;

        setStockBusyId(editingApartment._id);
        try {
            // Update apartment details using the API service
            await api.put(`/apartments/${editingApartment._id}`, editForm);

            // Update local state
            setMine(prev => prev.map(apt =>
                apt._id === editingApartment._id
                    ? { ...apt, ...editForm }
                    : apt
            ));

            showNotification('Apartment updated successfully!', 'success');
            setShowEditModal(false);
            setEditingApartment(null);
        } catch (error) {
            showNotification('Error updating apartment: ' + (error.response?.data?.message || error.message), 'error');
        } finally {
            setStockBusyId(null);
        }
    };

    const handleUpdateRentalUnits = async (apartmentId, newUnits) => {
        setStockBusyId(apartmentId);
        try {
            console.log('Updating rental units:', { apartmentId, newUnits });
            const stockData = { availableRentalUnits: newUnits };
            console.log('Sending stock data:', stockData);

            await updateStockAvailability(apartmentId, stockData);

            // Update local state
            setMine(prev => prev.map(apt =>
                apt._id === apartmentId
                    ? { ...apt, availableRentalUnits: newUnits }
                    : apt
            ));
            showNotification('Rental units updated successfully!', 'success');
        } catch (error) {
            console.error('Error updating rental units:', error);
            console.error('Error response:', error.response?.data);
            showNotification(error.response?.data?.message || 'Error updating rental units', 'error');
        } finally {
            setStockBusyId(null);
        }
    };

    const handleUpdateViewingSlots = async (apartmentId, newSlots) => {
        setStockBusyId(apartmentId);
        try {
            console.log('Updating viewing slots:', { apartmentId, newSlots });
            const stockData = { viewingSlots: newSlots };
            console.log('Sending stock data:', stockData);

            await updateStockAvailability(apartmentId, stockData);

            // Update local state
            setMine(prev => prev.map(apt =>
                apt._id === apartmentId
                    ? { ...apt, viewingSlots: newSlots }
                    : apt
            ));
            showNotification('Viewing slots updated successfully!', 'success');
        } catch (error) {
            console.error('Error updating viewing slots:', error);
            console.error('Error response:', error.response?.data);
            showNotification(error.response?.data?.message || 'Error updating viewing slots', 'error');
        } finally {
            setStockBusyId(null);
        }
    };

    const handleBookingStatusChange = async (bookingId, newStatus, bookingType) => {
        setBusyId(bookingId);
        try {
            await setBookingStatus(bookingId, newStatus);

            // Update the appropriate state based on booking type
            if (bookingType === 'viewing') {
                setViewingRequests(prev => prev.map(b =>
                    b._id === bookingId
                        ? { ...b, status: newStatus }
                        : b
                ));
            } else {
                setRentalApplications(prev => prev.map(b =>
                    b._id === bookingId
                        ? { ...b, status: newStatus }
                        : b
                ));
            }

            // Refresh apartment data to update stock after booking status change
            try {
                const updatedApartments = await getMyApartments();
                setMine(updatedApartments.data);
            } catch (refreshError) {
                console.error('Error refreshing apartments after booking update:', refreshError);
            }

            showNotification(`Booking ${newStatus} successfully!`, 'success');
        } catch (error) {
            showNotification(error.response?.data?.message || `Error ${newStatus} booking`, 'error');
        } finally {
            setBusyId(null);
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

    if (loading) return <div className="container"><p>Loading…</p></div>;

    return (
        <div className="seller-dashboard container">
            <Notification {...notification} />

            <h1>Seller Dashboard</h1>

            <h2>My Apartments</h2>
            <div className="apartments-grid">
                {mine.map(apt => {
                    const apartmentStats = byId[String(apt._id)] || {};
                    console.log(`Apartment ${apt._id} stats:`, apartmentStats);
                    return (
                        <div key={apt._id} className="apartment-card">
                            <ApartmentCard apartment={apt} />
                            <div className="apartment-actions">
                                <button
                                    className="btn secondary"
                                    onClick={() => handleEditApartment(apt)}
                                >
                                    Edit
                                </button>
                                <div className="stock-controls">
                                    <div className="stock-row">
                                        <label>Rental Units:</label>
                                        <input
                                            type="number"
                                            min="0"
                                            value={apt.availableRentalUnits || 0}
                                            onChange={(e) => handleUpdateRentalUnits(apt._id, parseInt(e.target.value))}
                                            disabled={stockBusyId === apt._id}
                                            className="stock-input"
                                        />
                                    </div>
                                    <div className="stock-row">
                                        <label>Viewing Slots:</label>
                                        <input
                                            type="number"
                                            min="0"
                                            value={apt.viewingSlots || 0}
                                            onChange={(e) => handleUpdateViewingSlots(apt._id, parseInt(e.target.value))}
                                            disabled={stockBusyId === apt._id}
                                            className="stock-input"
                                        />
                                    </div>
                                    {stockBusyId === apt._id && <span className="loading">Updating...</span>}
                                </div>
                            </div>
                            <div className="apartment-stats">
                                <span>❤️ {apartmentStats.favorites || apt.favorites || 0} favorites</span>
                                <span>⭐ {apartmentStats.reviews || apt.ratingsCount || 0} reviews</span>
                            </div>
                        </div>
                    );
                })}
                {mine.length === 0 && <p>No apartments yet. <Link to="/add-apartment">Add your first apartment</Link></p>}
            </div>

            <h2>Incoming Viewing Requests</h2>
            <div className="bookings-grid">
                {viewingRequests.map(bk => {
                    const details = formatBookingDetails(bk);
                    return (
                        <div key={bk._id} className="booking-card viewing-request">
                            <div className="booking-header">
                                <h3>{bk.apartment?.title || 'Apartment'}</h3>
                                <span className="booking-type-badge viewing">Viewing Request</span>
                                <span
                                    className="status-badge"
                                    style={{ backgroundColor: getStatusColor(bk.status) }}
                                >
                                    {bk.status || 'pending'}
                                </span>
                            </div>

                            <div className="booking-details">
                                <p><strong>From:</strong> {bk.buyer?.name || 'Unknown'} ({bk.buyer?.email || 'No email'})</p>
                                <p><strong>Requested Date:</strong> {details.date}</p>
                                <p><strong>Requested Time:</strong> {details.time}</p>
                                <p><strong>Duration:</strong> {details.duration}</p>
                                <p><strong>Location:</strong> {bk.apartment?.location || '—'}</p>
                                {details.note && <p><strong>Note:</strong> {details.note}</p>}
                            </div>

                            <div className="booking-actions">
                                {bk.status === 'pending' && (
                                    <>
                                        <button
                                            className="btn success"
                                            onClick={() => handleBookingStatusChange(bk._id, 'approved', 'viewing')}
                                            disabled={busyId === bk._id}
                                        >
                                            {busyId === bk._id ? 'Approving...' : 'Approve'}
                                        </button>
                                        <button
                                            className="btn danger"
                                            onClick={() => handleBookingStatusChange(bk._id, 'declined', 'viewing')}
                                            disabled={busyId === bk._id}
                                        >
                                            {busyId === bk._id ? 'Declining...' : 'Decline'}
                                        </button>
                                    </>
                                )}
                                {bk.status === 'approved' && (
                                    <>
                                        <span className="status-message">Viewing approved and scheduled</span>
                                        <button
                                            className="btn secondary"
                                            onClick={() => handleBookingStatusChange(bk._id, 'pending', 'viewing')}
                                            disabled={busyId === bk._id}
                                        >
                                            Mark Pending
                                        </button>
                                        <button
                                            className="btn danger"
                                            onClick={() => handleBookingStatusChange(bk._id, 'declined', 'viewing')}
                                            disabled={busyId === bk._id}
                                        >
                                            Decline
                                        </button>
                                    </>
                                )}
                                {bk.status === 'declined' && (
                                    <>
                                        <span className="status-message">Viewing declined</span>
                                        <button
                                            className="btn secondary"
                                            onClick={() => handleBookingStatusChange(bk._id, 'pending', 'viewing')}
                                            disabled={busyId === bk._id}
                                        >
                                            Mark Pending
                                        </button>
                                        <button
                                            className="btn success"
                                            onClick={() => handleBookingStatusChange(bk._id, 'approved', 'viewing')}
                                            disabled={busyId === bk._id}
                                        >
                                            Approve
                                        </button>
                                        <button
                                            className="btn danger"
                                            onClick={async () => {
                                                try {
                                                    await hardDeleteBooking(bk._id);
                                                    setViewingRequests(prev => prev.filter(b => b._id !== bk._id));

                                                    // Refresh apartment data to update stock after hard delete
                                                    try {
                                                        const updatedApartments = await getMyApartments();
                                                        setMine(updatedApartments.data);
                                                    } catch (refreshError) {
                                                        console.error('Error refreshing apartments after hard delete:', refreshError);
                                                    }

                                                    showNotification('Request removed', 'success');
                                                } catch (e) {
                                                    showNotification(e.response?.data?.message || 'Error removing request', 'error');
                                                }
                                            }}
                                            disabled={busyId === bk._id}
                                        >
                                            Delete
                                        </button>
                                    </>
                                )}
                            </div>
                        </div>
                    );
                })}
                {viewingRequests.length === 0 && <p>No viewing requests yet.</p>}
            </div>

            <h2>Incoming Rental Applications</h2>
            <div className="bookings-grid">
                {rentalApplications.map(bk => {
                    const details = formatBookingDetails(bk);
                    return (
                        <div key={bk._id} className="booking-card rental-application">
                            <div className="booking-header">
                                <h3>{bk.apartment?.title || 'Apartment'}</h3>
                                <span className="booking-type-badge rental">Rental Application</span>
                                <span
                                    className="status-badge"
                                    style={{ backgroundColor: getStatusColor(bk.status) }}
                                >
                                    {bk.status || 'pending'}
                                </span>
                            </div>

                            <div className="booking-details">
                                <p><strong>From:</strong> {bk.buyer?.name || 'Unknown'} ({bk.buyer?.email || 'No email'})</p>
                                <p><strong>Move-in Date:</strong> {details.date}</p>
                                <p><strong>Lease Duration:</strong> {details.duration}</p>
                                <p><strong>Unit Number:</strong> {bk.unitNumber || 'Any available'}</p>
                                <p><strong>Location:</strong> {bk.apartment?.location || '—'}</p>
                                {bk.monthlyRent && <p><strong>Monthly Rent Offer:</strong> ৳{bk.monthlyRent}/month</p>}
                                {bk.depositAmount && <p><strong>Security Deposit:</strong> ৳{bk.depositAmount}</p>}
                                {details.note && <p><strong>Note:</strong> {details.note}</p>}
                            </div>

                            <div className="booking-actions">
                                {bk.status === 'pending' && (
                                    <>
                                        <button
                                            className="btn success"
                                            onClick={() => handleBookingStatusChange(bk._id, 'approved', 'rental')}
                                            disabled={busyId === bk._id}
                                        >
                                            {busyId === bk._id ? 'Approving...' : 'Approve'}
                                        </button>
                                        <button
                                            className="btn danger"
                                            onClick={() => handleBookingStatusChange(bk._id, 'declined', 'rental')}
                                            disabled={busyId === bk._id}
                                        >
                                            {busyId === bk._id ? 'Declining...' : 'Decline'}
                                        </button>
                                    </>
                                )}
                                {bk.status === 'approved' && (
                                    <>
                                        <span className="status-message">Rental application approved</span>
                                        <button
                                            className="btn secondary"
                                            onClick={() => handleBookingStatusChange(bk._id, 'pending', 'rental')}
                                            disabled={busyId === bk._id}
                                        >
                                            Mark Pending
                                        </button>
                                        <button
                                            className="btn danger"
                                            onClick={() => handleBookingStatusChange(bk._id, 'declined', 'rental')}
                                            disabled={busyId === bk._id}
                                        >
                                            Decline
                                        </button>
                                    </>
                                )}
                                {bk.status === 'declined' && (
                                    <>
                                        <span className="status-message">Rental application declined</span>
                                        <button
                                            className="btn secondary"
                                            onClick={() => handleBookingStatusChange(bk._id, 'pending', 'rental')}
                                            disabled={busyId === bk._id}
                                        >
                                            Mark Pending
                                        </button>
                                        <button
                                            className="btn success"
                                            onClick={() => handleBookingStatusChange(bk._id, 'approved', 'rental')}
                                            disabled={busyId === bk._id}
                                        >
                                            Approve
                                        </button>
                                        <button
                                            className="btn danger"
                                            onClick={async () => {
                                                try {
                                                    await hardDeleteBooking(bk._id);
                                                    setRentalApplications(prev => prev.filter(b => b._id !== bk._id));

                                                    // Refresh apartment data to update stock after hard delete
                                                    try {
                                                        const updatedApartments = await getMyApartments();
                                                        setMine(updatedApartments.data);
                                                    } catch (refreshError) {
                                                        console.error('Error refreshing apartments after hard delete:', refreshError);
                                                    }

                                                    showNotification('Application removed', 'success');
                                                } catch (e) {
                                                    showNotification(e.response?.data?.message || 'Error removing application', 'error');
                                                }
                                            }}
                                            disabled={busyId === bk._id}
                                        >
                                            Delete
                                        </button>
                                    </>
                                )}
                            </div>
                        </div>
                    );
                })}
                {rentalApplications.length === 0 && <p>No rental applications yet.</p>}
            </div>

            {/* Edit Apartment Modal */}
            {showEditModal && editingApartment && (
                <div className="modal-overlay" onClick={() => setShowEditModal(false)}>
                    <div className="modal-content" onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>Edit Apartment</h2>
                            <button
                                className="close-btn"
                                onClick={() => setShowEditModal(false)}
                            >
                                ×
                            </button>
                        </div>

                        <div className="modal-body">
                            <div className="form-group">
                                <label>Apartment Image URL</label>
                                <div className="image-input-section">
                                    {editForm.image && (
                                        <div className="image-preview">
                                            <img src={editForm.image} alt="Apartment preview" />
                                        </div>
                                    )}
                                    <input
                                        type="url"
                                        value={editForm.image}
                                        onChange={handleImageChange}
                                        className="form-input"
                                        placeholder="Enter image URL (e.g., https://example.com/image.jpg)"
                                    />
                                </div>
                            </div>

                            <div className="form-group">
                                <label>Title</label>
                                <input
                                    type="text"
                                    value={editForm.title}
                                    onChange={(e) => setEditForm(prev => ({ ...prev, title: e.target.value }))}
                                    className="form-input"
                                />
                            </div>

                            <div className="form-group">
                                <label>Description</label>
                                <textarea
                                    value={editForm.description}
                                    onChange={(e) => setEditForm(prev => ({ ...prev, description: e.target.value }))}
                                    className="form-input"
                                    rows="3"
                                />
                            </div>

                            <div className="form-row">
                                <div className="form-group">
                                    <label>Location</label>
                                    <input
                                        type="text"
                                        value={editForm.location}
                                        onChange={(e) => setEditForm(prev => ({ ...prev, location: e.target.value }))}
                                        className="form-input"
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Rent (৳)</label>
                                    <input
                                        type="number"
                                        value={editForm.rent}
                                        onChange={(e) => setEditForm(prev => ({ ...prev, rent: e.target.value }))}
                                        className="form-input"
                                    />
                                </div>
                            </div>

                            <div className="form-row">
                                <div className="form-group">
                                    <label>Bedrooms</label>
                                    <input
                                        type="number"
                                        value={editForm.beds}
                                        onChange={(e) => setEditForm(prev => ({ ...prev, beds: e.target.value }))}
                                        className="form-input"
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Bathrooms</label>
                                    <input
                                        type="number"
                                        value={editForm.baths}
                                        onChange={(e) => setEditForm(prev => ({ ...prev, baths: e.target.value }))}
                                        className="form-input"
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Size (sq ft)</label>
                                    <input
                                        type="number"
                                        value={editForm.size}
                                        onChange={(e) => setEditForm(prev => ({ ...prev, size: e.target.value }))}
                                        className="form-input"
                                    />
                                </div>
                            </div>

                            <div className="form-row">
                                <div className="form-group">
                                    <label>Total Rental Units</label>
                                    <input
                                        type="number"
                                        value={editForm.totalRentalUnits}
                                        onChange={(e) => setEditForm(prev => ({ ...prev, totalRentalUnits: e.target.value }))}
                                        className="form-input"
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Available Rental Units</label>
                                    <input
                                        type="number"
                                        value={editForm.availableRentalUnits}
                                        onChange={(e) => setEditForm(prev => ({ ...prev, availableRentalUnits: e.target.value }))}
                                        className="form-input"
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Viewing Slots</label>
                                    <input
                                        type="number"
                                        value={editForm.viewingSlots}
                                        onChange={(e) => setEditForm(prev => ({ ...prev, viewingSlots: e.target.value }))}
                                        className="form-input"
                                    />
                                </div>
                            </div>

                            <div className="form-group">
                                <label>Viewing Hours</label>
                                <input
                                    type="text"
                                    value={editForm.viewingHours}
                                    onChange={(e) => setEditForm(prev => ({ ...prev, viewingHours: e.target.value }))}
                                    className="form-input"
                                    placeholder="e.g., 9 AM - 6 PM"
                                />
                            </div>
                        </div>

                        <div className="modal-actions">
                            <button
                                className="btn primary"
                                onClick={handleSaveEdit}
                                disabled={stockBusyId === editingApartment._id}
                            >
                                {stockBusyId === editingApartment._id ? 'Saving...' : 'Save Changes'}
                            </button>
                            <button
                                className="btn secondary"
                                onClick={() => setShowEditModal(false)}
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
