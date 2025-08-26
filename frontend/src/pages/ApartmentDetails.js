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

    animate("beds", targets.beds, 700);
    animate("baths", targets.baths, 800);
    animate("size", targets.size, 1000);
    animate("rent", targets.rent, 1100);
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
          <div className="crumbs">Home / Apartments</div>
          <h1 className="hero-title">Apartment details</h1>
          {apartment?.owner && (
            <p className="hero-subtitle">
              Added by {apartment.owner.name || apartment.owner.email}
            </p>
          )}
          <div className="hero-actions">
            <FavoriteButton apartmentId={apartment._id} />
            {isAuthed && (
              <button className="delete-btn ghost" onClick={handleDeleteApartment}>
                Delete Apartment
              </button>
            )}
            {isAuthed && user?._id !== apartment?.owner?._id && (
              <button className="btn" onClick={async () => {
                try {
                  const { data: thread } = await startThread(apartment._id);
                  navigate(`/messages?open=${thread._id}`);
                } catch (e) {
                  alert(e.response?.data?.message || 'Error starting conversation');
                }
              }}>Message Seller</button>
            )}
          </div>
        </div>
      </section>

      {/* ======= MEDIA + STATS CARD ======= */}
      <section className="details-main container">
        <div className="media-card">
          <img src={heroUrl} alt={apartment.title} className="media-img" />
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
      {isAuthed && user?._id !== apartment?.owner?._id && (
        <section className="container" style={{ marginTop: "1rem" }}>
          <h2 className="section-title">Request a Viewing</h2>
          <div style={{ display: "grid", gridTemplateColumns: "260px 1fr auto", gap: 10, alignItems: "center" }}>
            <input
              type="datetime-local"
              value={bookingAt}
              onChange={(e) => setBookingAt(e.target.value)}
              style={{ padding: "10px 12px", border: "1px solid #e5e7eb", borderRadius: 8 }}
            />
            <input
              placeholder="Add a short note (optional)"
              value={bookingNote}
              onChange={(e) => setBookingNote(e.target.value)}
              style={{ padding: "10px 12px", border: "1px solid #e5e7eb", borderRadius: 8 }}
            />
            <button
              className="btn"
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
            >Request</button>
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
