// src/pages/ApartmentDetails.js
import React, { useEffect, useState, useMemo } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import "./ApartmentDetails.css";
import FavoriteButton from "../components/FavoriteButton";
import { incrementApartmentView, startThread, createBooking } from "../services/api";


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
  const [bookingAt, setBookingAt] = useState("");
  const [bookingNote, setBookingNote] = useState("");
  const [bookingBusy, setBookingBusy] = useState(false);
  // animated values for the little counter effect
  const [anim, setAnim] = useState({ beds: 0, baths: 0, size: 0, rent: 0 });

  // Removed immediate increment to avoid double-counting

  // fetch data
  useEffect(() => {
    const fetchApartmentDetails = async () => {
      try {
        const { data } = await api.get(`/apartments/${id}`);
        setApartment(data.apartment);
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
              {isAuthed && user?._id === apartment?.owner?._id && (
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
      {/* ======= BOOK A VIEWING ======= */}
      {isAuthed && user?._id !== apartment?.owner?._id && user?.role !== 'seller' && (
        <section className="container booking-section">
          <div className="booking-container">
            <div className="booking-header">
              <h2 className="section-title">Request a Viewing</h2>
              <div className="availability-badge">
                {apartment?.unitsAvailable <= 0 ? (
                  <span className="badge out-of-stock">Out of Stock</span>
                ) : apartment?.unitsAvailable <= 2 ? (
                  <span className="badge limited">Limited ({apartment.unitsAvailable} left)</span>
                ) : (
                  <span className="badge available">Available</span>
                )}
              </div>
            </div>

            {/* Stock Availability Check */}
            {apartment?.unitsAvailable <= 0 ? (
              <div className="out-of-stock-message">
                <div className="alert alert-warning">
                  <div className="alert-icon">⚠️</div>
                  <div className="alert-content">
                    <strong>Out of Stock</strong>
                    <p>This apartment is currently not available for viewing. Please check back later or contact the seller for updates.</p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="booking-form">
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Preferred Date & Time</label>
                    <input
                      type="datetime-local"
                      value={bookingAt}
                      onChange={(e) => setBookingAt(e.target.value)}
                      className="form-input"
                      placeholder="Select date and time"
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Additional Notes</label>
                    <input
                      placeholder="Add a short note (optional)"
                      value={bookingNote}
                      onChange={(e) => setBookingNote(e.target.value)}
                      className="form-input"
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">&nbsp;</label>
                    <button
                      className="request-btn"
                      disabled={!bookingAt || bookingBusy}
                      onClick={async () => {
                        if (!bookingAt) return;
                        setBookingBusy(true);
                        try {
                          await createBooking(id, new Date(bookingAt).toISOString(), bookingNote);
                          alert("Viewing request sent!");
                          setBookingAt("");
                          setBookingNote("");
                        } catch (e) {
                          alert(e.response?.data?.message || "Error creating booking");
                        } finally {
                          setBookingBusy(false);
                        }
                      }}
                    >
                      {bookingBusy ? (
                        <span className="loading-spinner"></span>
                      ) : (
                        <>Request Viewing</>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Stock Information */}
            {apartment?.unitsAvailable !== undefined && (
              <div className="stock-info">
                <div className="stock-header">
                  <span className="stock-icon">📊</span>
                  <strong>Availability Status</strong>
                </div>
                <div className="stock-details">
                  {apartment.unitsAvailable <= 0 ? (
                    <span className="stock-status out-of-stock">Out of Stock</span>
                  ) : apartment.unitsAvailable <= 2 ? (
                    <span className="stock-status limited">Limited ({apartment.unitsAvailable} unit{apartment.unitsAvailable !== 1 ? 's' : ''} available)</span>
                  ) : (
                    <span className="stock-status available">Available ({apartment.unitsAvailable} units)</span>
                  )}
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* ======= REVIEWS ======= */}
      <section className="reviews container">
        <h2 className="section-title">Reviews</h2>

        {reviews.map((r) => {
          const when = r.createdAt ? new Date(r.createdAt).toLocaleString() : "";
          const canDelete = isAuthed && r.user?._id === user?._id;

          const handleDelete = async () => {
            if (!window.confirm("Delete your review?")) return;
            try {
              await api.delete(`/reviews/${r._id}`, {
                headers: { Authorization: `Bearer ${token}` },
              });
              setReviews((list) => list.filter((x) => x._id !== r._id));
            } catch (e) {
              alert(e.response?.data?.message || "Error deleting review");
            }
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
  );
}
