// src/pages/ApartmentDetails.js

import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../services/api";
import { useAuth } from "../context/AuthContext"; // Importing AuthContext
import "./ApartmentDetails.css";
import FavoriteButton from "../components/FavoriteButton";

function ApartmentDetails() {
  const { id } = useParams(); // Get apartment ID from URL
  const navigate = useNavigate();

  // Auth context to access logged-in user's data
  const { isAuthed, user, token } = useAuth();

  // States for apartment, reviews, review form, and loading states
  const [apartment, setApartment] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [selectedRating, setSelectedRating] = useState(5);
  const [reviewText, setReviewText] = useState("");
  const [loading, setLoading] = useState(true); // Track loading state
  const [error, setError] = useState(null);


  // Fetch apartment details and reviews
  useEffect(() => {
    const fetchApartmentDetails = async () => {
      try {
        const response = await api.get(`/apartments/${id}`);
        setApartment(response.data.apartment); // Apartment details
        setReviews(response.data.reviews); // Reviews related to apartment
      } catch (err) {
        console.error("Error fetching apartment:", err);
        setError("Error loading apartment");
      } finally {
        setLoading(false); // Set loading to false after data fetching
      }
    };

    fetchApartmentDetails();
  }, [id]);

  // Handle deleting the apartment (only for logged-in users)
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

  // Handle submitting a review (only for logged-in users)
  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setError("");  // Clear previous errors

    // Log the review data
    console.log("Submitting review:", {
      apartment: id,
      rating: selectedRating,
      comment: reviewText,
    });

    try {
      const response = await api.post(
        "/reviews",
        { apartment: id, rating: selectedRating, comment: reviewText },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      console.log("Review submission response:", response);
      const res = await api.get(`/reviews/${id}`);
      setReviews(res.data);
      setSelectedRating(5);
      setReviewText("");
    } catch (err) {
      console.error("Error submitting review:", err);
      setError(err.response?.data?.message || "Error submitting review");
    }

  };



  if (loading) return <div>Loading...</div>; // Show loading state while fetching data

  // If there is an error, display the error message
  if (error) {
    return <div>{error}</div>;
  }

  return (
    <div className="details-container">
      <h1 className="Title">Apartment Details</h1>
      <FavoriteButton apartmentId={apartment._id} />
      <img src={apartment.image} alt={apartment.title} className="details-image" />
      <div className="details-info">
        <p><b>Title:</b> {apartment.title}</p>
        <p><b>Location:</b> {apartment.location}</p>
        <p><b>Rent:</b> {apartment.rent}</p>
        <p><b>Beds:</b> {apartment.beds}</p>
        <p><b>Baths:</b> {apartment.baths}</p>
        <p><b>Size:</b> {apartment.size}</p>

        {/* Show delete button only for logged-in users */}
        {isAuthed && (
          <button className="delete-btn" onClick={handleDeleteApartment}>
            Delete Apartment
          </button>
        )}
      </div>

      {/* Reviews Section */}
      <div className="reviews-section">
        <h2>Reviews</h2>

        {reviews.length === 0 ? (
          <p>No reviews yet.</p>
        ) : (
          reviews.map((r) => {
            const formattedDate = r.createdAt ? new Date(r.createdAt).toLocaleString() : 'No date available';

            return (
              <div key={r._id} className="review-card">
                <strong>{r.user?.email || r.user?.name || "Anonymous"}</strong> — {r.rating} ⭐
                <p>{r.comment}</p>
                <small>{formattedDate}</small>

                {/* Show delete button for the review's author */}
                {isAuthed && r.user?._id === user?._id && (
                  <button
                    className="delete-review-btn"
                    onClick={async () => {
                      if (!window.confirm("Delete your review?")) return;
                      try {
                        await api.delete(`/reviews/${r._id}`, {
                          headers: { Authorization: `Bearer ${token}` },
                        });
                        setReviews((rs) => rs.filter((x) => x._id !== r._id));
                      } catch (e) {
                        alert(e.response?.data?.message || "Error deleting review");
                      }
                    }}
                  >
                    Delete
                  </button>
                )}
              </div>
            );
          })
        )}

        {/* Review form only for logged-in users */}
        {isAuthed && (
          <form onSubmit={handleReviewSubmit} className="review-form">
            <label>
              Rating:
              <select value={selectedRating} onChange={(e) => setSelectedRating(+e.target.value)}>
                {[1, 2, 3, 4, 5].map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Comment:
              <textarea
                value={reviewText}
                onChange={(e) => setReviewText(e.target.value)}
                maxLength={500}
              />
            </label>

            <button type="submit">Submit Review</button>
          </form>
        )}
      </div>
    </div>
  );
}

export default ApartmentDetails;