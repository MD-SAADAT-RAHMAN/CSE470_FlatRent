// src/pages/ApartmentDetails.js
import React, { useEffect, useState, useMemo } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import "./ApartmentDetails.css";
import FavoriteButton from "../components/FavoriteButton";
import Notification from "../components/Notification";
import { incrementApartmentView, startThread, createViewingBooking, createRentalBooking } from "../services/api";


export default function ApartmentDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthed, user, token } = useAuth();

  const [apartment, setApartment] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [selectedRating, setSelectedRating] = useState(5);
  const [reviewText, setReviewText] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  // Booking state
  const [bookingType, setBookingType] = useState("viewing"); // "viewing" or "rental"
  const [bookingBusy, setBookingBusy] = useState(false);

  // Viewing booking state
  const [viewingDate, setViewingDate] = useState("");
  const [viewingDuration, setViewingDuration] = useState(1);
  const [viewingNote, setViewingNote] = useState("");

  // Rental booking state
  const [unitNumber, setUnitNumber] = useState("");
  const [moveInDate, setMoveInDate] = useState("");
  const [leaseDuration, setLeaseDuration] = useState(12);
  const [depositAmount, setDepositAmount] = useState("");
  const [monthlyRent, setMonthlyRent] = useState("");
  const [rentalNote, setRentalNote] = useState("");
  // animated values for the little counter effect
  const [anim, setAnim] = useState({ beds: 0, baths: 0, size: 0, rent: 0 });
  const [notification, setNotification] = useState({ visible: false, message: '', type: 'info' });
  const [deleteReviewTarget, setDeleteReviewTarget] = useState(null);

  const showNotification = (message, type = 'info') => {
    setNotification({ visible: true, message, type });
    setTimeout(() => setNotification(prev => ({ ...prev, visible: false })), 4000);
  };

  // Removed immediate increment to avoid double-counting

  // fetch data
  useEffect(() => {
    const fetchApartmentDetails = async () => {
      try {
        const { data } = await api.get(`/apartments/${id}`);
        // Hide details if rental units are out of stock and no viewing slots
        const apt = data.apartment;
        const rentalUnits = typeof apt?.availableRentalUnits === 'number' ? apt.availableRentalUnits : (apt?.unitsAvailable ?? 0);
        const hasViewing = (apt?.viewingSlots ?? 0) > 0;
        if (rentalUnits <= 0 && !hasViewing) {
          setError('This apartment is currently out of stock.');
          setApartment(null);
        } else {
          setApartment(apt);
        }
        setReviews(data.reviews);
      } catch (err) {
        console.error("Error fetching apartment:", err);
        setError("Error loading apartment");
      } finally {
        setLoading(false);
      }
    };
    fetchApartmentDetails();
  }, [id]);

  // run animations once apartment is set
  useEffect(() => {
    if (!apartment) return;

    const toNum = (v) => {
      const n = String(v ?? "").replace(/[^0-9]/g, "");
      return n ? Number(n) : 0;
    };

    const targets = {
      beds: Number(apartment.beds ?? 0),
      baths: Number(apartment.baths ?? 0),
      size: toNum(apartment.size),
      rent: toNum(apartment.rent),
    };

    const animate = (key, to, dur = 900) => {
      const start = 0;
      const t0 = performance.now();
      const d = Math.max(350, dur);
      const step = (now) => {
        const p = Math.min(1, (now - t0) / d);
        const eased = 1 - Math.pow(1 - p, 3);
        setAnim((s) => ({ ...s, [key]: Math.round(start + (to - start) * eased) }));
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };

    animate("beds", targets.beds, 2000);
    animate("baths", targets.baths, 2200);
    animate("size", targets.size, 2500);
    animate("rent", targets.rent, 2800);
  }, [apartment]);

  useEffect(() => {
    if (!id) return;
    const ttlMs = 6 * 60 * 60 * 1000; // 6 hours
    const key = `viewed:${id}`;
    const now = Date.now();
    try {
      const raw = localStorage.getItem(key);
      const last = raw ? Number(raw) : 0;
      if (!last || now - last > ttlMs) {
        localStorage.setItem(key, String(now));
        incrementApartmentView(id).catch(() => { });
      }
    } catch (_) {
      // Fallback to session if localStorage not available
      if (!sessionStorage.getItem(key)) {
        sessionStorage.setItem(key, '1');
        incrementApartmentView(id).catch(() => { });
      }
    }
  }, [id]);



  const handleDeleteApartment = async () => {
    if (!window.confirm("Delete this apartment?")) return;
    try {
      await api.delete(`/apartments/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      alert("Apartment deleted!");
      navigate("/apartments");
    } catch {
      alert("Error deleting apartment");
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await api.post(
        "/reviews",
        { apartment: id, rating: selectedRating, comment: reviewText },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const res = await api.get(`/reviews/${id}`);
      setReviews(res.data);
      setSelectedRating(5);
      setReviewText("");
    } catch (err) {
      console.error("Error submitting review:", err);
      setError(err.response?.data?.message || "Error submitting review");
    }
  };

  const heroUrl = apartment?.image || "/img/placeholder.jpg";

  // Small stats row (adapted to your fields)
  const stats = useMemo(
    () => [
      { label: "SQUARE FEET", value: anim.size ? `${anim.size.toLocaleString()} sq ft` : "—" },
      { label: "BEDS", value: anim.beds || "—" },
      { label: "BATHS", value: anim.baths || "—" },
      { label: "RENT", value: anim.rent ? `৳${anim.rent.toLocaleString()}` : "—" },
      { label: "LOCATION", value: apartment?.location || "—" },
    ],
    [anim.size, anim.beds, anim.baths, anim.rent, apartment?.location]
  );

  if (loading) return <div>Loading...</div>;
  if (error) return <div>{error}</div>;
  if (!apartment) return null;

  return (
    <div className="apt-details-page">
      <Notification
        visible={notification.visible}
        message={notification.message}
        type={notification.type}
        onClose={() => setNotification({ ...notification, visible: false })}
      />
      {/* ======= HERO ======= */}
      <section
        className="details-hero"
        style={{ backgroundImage: `url("${heroUrl}")` }}
        aria-label="Apartment header image"
      >
        <div className="hero-scrim" />
        <div className="hero-inner container">
          <div className="hero-content">
            <div className="breadcrumbs">
              <span className="breadcrumb-item">Home</span>
              <span className="breadcrumb-separator">/</span>
              <span className="breadcrumb-item">Apartments</span>
              <span className="breadcrumb-separator">/</span>
              <span className="breadcrumb-item active">Apartment Details</span>
            </div>

            <div className="hero-info">
              <h1 className="hero-title">{apartment.title}</h1>
              {apartment?.owner && (
                <div className="owner-info">
                  <span className="owner-label">Added by</span>
                  <span className="owner-name">{apartment.owner.name || apartment.owner.email}</span>
                </div>
              )}
            </div>

            <div className="hero-actions">
              <FavoriteButton apartmentId={apartment._id} />
              {isAuthed && (user?._id === apartment?.owner?._id || user?.role === 'admin') && (
                <button className="action-btn delete-btn" onClick={handleDeleteApartment}>
                  <span className="btn-icon">🗑️</span>
                  <span className="btn-text">Delete Apartment</span>
                </button>
              )}
              {isAuthed && user?._id !== apartment?.owner?._id && user?.role !== 'seller' && (
                <button className="action-btn message-btn" onClick={async () => {
                  try {
                    const { data: thread } = await startThread(apartment._id);
                    navigate(`/messages?open=${thread._id}`);
                  } catch (e) {
                    alert(e.response?.data?.message || 'Error starting conversation');
                  }
                }}>
                  <span className="btn-text">Message Seller</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ======= MEDIA + STATS CARD ======= */}
      <section className="details-main container">
        <div className="media-card">
          <div className="media-image-container">
            <img src={heroUrl} alt={apartment.title} className="media-img" />
            {apartment.isFeatured && (
              <div className="image-overlay">
                <div className="overlay-content">
                  <span className="overlay-text">Featured Property</span>
                </div>
              </div>
            )}
          </div>
          <div className="stats-bar">
            {stats.map((s, i) => (
              <div className="stat" key={i}>
                <div className="stat-value">{s.value}</div>
                <div className="stat-label">{s.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* ======= INFO GRID ======= */}
        {/* <div className="info-grid">
          <div className="info-item"><b>Rent:</b> {anim.rent ? `৳${anim.rent.toLocaleString()}` : "—"}</div>
          <div className="info-item"><b>Beds:</b> {anim.beds || "—"}</div>
          <div className="info-item"><b>Baths:</b> {anim.baths || "—"}</div>
          <div className="info-item"><b>Size:</b> {anim.size ? anim.size.toLocaleString() : "—"} sq ft</div>

        </div> */}
      </section>

      {/* ======= REVIEWS ======= */}
      {/* ======= CONTENT GRID: left (content/reviews) + right (booking) ======= */}
      <section className="container details-grid">
        {/* LEFT: main content under the stats bar */}
        <div className="details-maincol">
          {/* ======= REVIEWS (single location, below stats) ======= */}
          <section className="reviews">
            <h2 className="section-title">Reviews</h2>

            {reviews.map((r) => {
              const when = r.createdAt ? new Date(r.createdAt).toLocaleString() : "";
              const canDelete = isAuthed && r.user?._id === user?._id;

              const handleDelete = async () => {
                setDeleteReviewTarget(r._id);
              };

              return (
                <article key={r._id} className="review-card">
                  <header className="review-head">
                    <strong>{r.user?.email || r.user?.name || "Anonymous"}</strong>
                    <span className="rating-pill">{r.rating}/5</span>
                  </header>
                  <p className="review-body">{r.comment}</p>
                  <footer className="review-foot">
                    <small>{when}</small>
                    {canDelete && (
                      <button className="delete-review-btn" onClick={handleDelete}>
                        Delete
                      </button>
                    )}
                  </footer>
                </article>
              );
            })}

            {isAuthed && (
              <form className="review-form" onSubmit={handleReviewSubmit}>
                <div className="form-row">
                  <label htmlFor="rating">Rating (0–5)</label>
                  <div className="rating-select">
                    <select
                      id="rating"
                      className="rating-dropdown"
                      value={selectedRating}
                      onChange={(e) => setSelectedRating(+e.target.value)}
                    >
                      {[1, 2, 3, 4, 5].map((n) => (
                        <option key={n} value={n}>{n}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="form-row">
                  <label htmlFor="comment">Comment</label>
                  <textarea
                    id="comment"
                    value={reviewText}
                    onChange={(e) => setReviewText(e.target.value)}
                    maxLength={500}
                    placeholder="Share your experience…"
                  />
                </div>

                <button type="submit" className="submit-review">Submit Review</button>
              </form>
            )}
          </section>
        </div>

        <aside className="details-sidecol">
          <section className="booking-section">
            <div className="booking-container" data-mode={bookingType}>
              <div className="booking-header">
                <h2 className="section-title">Book This Apartment</h2>
                <div className="price-wrap">
                  <span className="price-amount">
                    {anim.rent ? `৳${anim.rent.toLocaleString()}` : "—"}
                  </span>
                  <span className="price-unit">/MONTH</span>
                </div>
              </div>

              <div className="availability-badges">
                <div className="availability-badge">
                  <span className="badge-label">Viewing Slots:</span>
                  {apartment?.viewingSlots <= 0 ? (
                    <span className="badge out-of-stock">No Slots</span>
                  ) : apartment?.viewingSlots <= 2 ? (
                    <span className="badge limited">Limited ({apartment.viewingSlots} left)</span>
                  ) : (
                    <span className="badge available">Available ({apartment.viewingSlots} slots)</span>
                  )}
                </div>
                <div className="availability-badge">
                  <span className="badge-label">Rental Units:</span>
                  {apartment?.availableRentalUnits <= 0 ? (
                    <span className="badge out-of-stock">No Units</span>
                  ) : apartment?.availableRentalUnits <= 2 ? (
                    <span className="badge limited">Limited ({apartment.availableRentalUnits} left)</span>
                  ) : (
                    <span className="badge available">Available ({apartment.availableRentalUnits} units)</span>
                  )}
                </div>
              </div>

              {isAuthed && user?._id !== apartment?.owner?._id && user?.role !== "seller" && (
                <>
                  {apartment?.viewingSlots <= 0 && apartment?.availableRentalUnits <= 0 ? (
                    <div className="out-of-stock-message">
                      <div className="alert alert-warning">
                        <div className="alert-icon">⚠️</div>
                        <div className="alert-content">
                          <strong>Out of Stock</strong>
                          <p>This apartment is currently not available for viewing.</p>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className={`booking-form fade-swap`}>
                      <div className="form-row">
                        <div className="form-group">
                          <label className="form-label">What would you like to do?</label>
                          <div
                            className="booking-type-selector"
                            style={{ "--idx": bookingType === "viewing" ? 0 : 1 }}
                          >
                            <button
                              type="button"
                              className={`booking-type-btn ${bookingType === "viewing" ? "active" : ""}`}
                              onClick={() => setBookingType("viewing")}
                            >
                              Book Viewing
                            </button>
                            <button
                              type="button"
                              className={`booking-type-btn ${bookingType === "rental" ? "active" : ""}`}
                              onClick={() => setBookingType("rental")}
                            >
                              Apply to Rent
                            </button>
                          </div>
                        </div>
                      </div>

                      {bookingType === "viewing" && (
                        <div className="form-panel">
                          <div className="form-grid">
                            <div className="form-group">
                              <label className="form-label">Preferred Date & Time</label>
                              <input
                                type="datetime-local"
                                value={viewingDate}
                                onChange={(e) => setViewingDate(e.target.value)}
                                className="form-input"
                                placeholder="Select date and time"
                              />
                            </div>
                            <div className="form-group">
                              <label className="form-label">Duration (hours)</label>
                              <select
                                value={viewingDuration}
                                onChange={(e) => setViewingDuration(parseInt(e.target.value))}
                                className="form-input"
                              >
                                <option value={1}>1 hour</option>
                                <option value={2}>2 hours</option>
                                <option value={3}>3 hours</option>
                              </select>
                            </div>
                          </div>

                          <div className="form-grid single">
                            <div className="form-group">
                              <label className="form-label">Additional Notes</label>
                              <input
                                placeholder="Any special requests for the viewing?"
                                value={viewingNote}
                                onChange={(e) => setViewingNote(e.target.value)}
                                className="form-input"
                              />
                            </div>
                          </div>

                          <div className="cta-row">
                            <button
                              className="request-btn"
                              disabled={!viewingDate || bookingBusy}
                              onClick={async () => {
                                if (!viewingDate) return;
                                setBookingBusy(true);
                                try {
                                  await createViewingBooking(
                                    id,
                                    new Date(viewingDate).toISOString(),
                                    viewingDuration,
                                    viewingNote
                                  );
                                  showNotification("Viewing request sent!", 'success');
                                  setViewingDate("");
                                  setViewingNote("");
                                } catch (e) {
                                  showNotification(e.response?.data?.message || "Error creating booking", 'error');
                                } finally {
                                  setBookingBusy(false);
                                }
                              }}
                            >
                              {bookingBusy ? <span className="loading-spinner"></span> : <>REQUEST VIEWING</>}
                            </button>
                          </div>
                        </div>
                      )}

                      {bookingType === "rental" && (
                        <div className="form-panel">
                          <div className="form-grid">
                            <div className="form-group">
                              <label className="form-label">Unit Number (if specific)</label>
                              <input
                                type="text"
                                value={unitNumber}
                                onChange={(e) => setUnitNumber(e.target.value)}
                                className="form-input"
                                placeholder="e.g., A-101 (optional)"
                              />
                            </div>
                            <div className="form-group">
                              <label className="form-label">Move-in Date</label>
                              <input
                                type="date"
                                value={moveInDate}
                                onChange={(e) => setMoveInDate(e.target.value)}
                                className="form-input"
                              />
                            </div>
                          </div>

                          <div className="form-grid">
                            <div className="form-group">
                              <label className="form-label">Lease Duration (months)</label>
                              <select
                                value={leaseDuration}
                                onChange={(e) => setLeaseDuration(parseInt(e.target.value))}
                                className="form-input"
                              >
                                <option value={6}>6 months</option>
                                <option value={12}>12 months</option>
                                <option value={18}>18 months</option>
                                <option value={24}>24 months</option>
                              </select>
                            </div>
                            <div className="form-group">
                              <label className="form-label">Monthly Rent (৳)</label>
                              <input
                                type="number"
                                value={monthlyRent}
                                onChange={(e) => setMonthlyRent(e.target.value)}
                                className="form-input"
                                placeholder="Expected monthly rent"
                              />
                            </div>
                          </div>

                          <div className="form-grid">
                            <div className="form-group">
                              <label className="form-label">Security Deposit (৳)</label>
                              <input
                                type="number"
                                value={depositAmount}
                                onChange={(e) => setDepositAmount(e.target.value)}
                                className="form-input"
                                placeholder="Security deposit amount"
                              />
                            </div>
                            <div className="form-group">
                              <label className="form-label">Additional Notes</label>
                              <input
                                placeholder="Any special requirements or questions?"
                                value={rentalNote}
                                onChange={(e) => setRentalNote(e.target.value)}
                                className="form-input"
                              />
                            </div>
                          </div>

                          <div className="cta-row">
                            <button
                              className="request-btn rental-btn"
                              disabled={!moveInDate || bookingBusy}
                              onClick={async () => {
                                if (!moveInDate) return;
                                setBookingBusy(true);
                                try {
                                  await createRentalBooking(
                                    id,
                                    unitNumber || undefined,
                                    new Date(moveInDate).toISOString(),
                                    leaseDuration,
                                    depositAmount ? parseFloat(depositAmount) : undefined,
                                    monthlyRent ? parseFloat(monthlyRent) : undefined,
                                    rentalNote
                                  );
                                  showNotification("Rental application sent!", 'success');
                                  setUnitNumber("");
                                  setMoveInDate("");
                                  setRentalNote("");
                                  setDepositAmount("");
                                  setMonthlyRent("");
                                } catch (e) {
                                  showNotification(e.response?.data?.message || "Error creating rental application", 'error');
                                } finally {
                                  setBookingBusy(false);
                                }
                              }}
                            >
                              {bookingBusy ? "Sending..." : "SUBMIT RENTAL APPLICATION"}
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </>
              )}
            </div>
          </section>
        </aside>
      </section>
      {/* Delete Review Confirmation Modal */}
      {deleteReviewTarget && (
        <div className="modal-overlay" onClick={() => setDeleteReviewTarget(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Delete your review?</h3>
              <button className="close-btn" onClick={() => setDeleteReviewTarget(null)}>×</button>
            </div>
            <div className="modal-body">
              <p>Are you sure you want to delete this review?</p>
            </div>
            <div className="modal-actions">
              <button className="btn secondary" onClick={() => setDeleteReviewTarget(null)}>Keep</button>
              <button
                className="btn danger"
                onClick={async () => {
                  try {
                    await api.delete(`/reviews/${deleteReviewTarget}`, { headers: { Authorization: `Bearer ${token}` } });
                    setReviews((list) => list.filter((x) => x._id !== deleteReviewTarget));
                    setDeleteReviewTarget(null);
                    showNotification('Review deleted', 'success');
                  } catch (e) {
                    showNotification(e.response?.data?.message || 'Error deleting review', 'error');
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