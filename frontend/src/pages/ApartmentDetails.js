// frontend/src/pages/ApartmentDetails.js
import React, { useEffect, useState } from "react";  // useeffet to fetch data and useState to store apartment details
import { useNavigate, useParams } from "react-router-dom"; // useParams to get the apartment ID from the URL
import api from "../services/api"; // custom Axios instance for backend requests
import "./ApartmentDetails.css";


// define the ApartmentDetails component
// this component fetches and displays the details of a specific apartment
function ApartmentDetails() {
  const { id } = useParams(); // useParams hook to get the apartment ID from the URL and save it in id variable
  const navigate = useNavigate();

  // State
  const [apartment, setApartment] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [selectedRating, setSelectedRating] = useState(5);
  const [reviewText, setReviewText] = useState("");

  // Auth flags
  const token = localStorage.getItem("token");
  const userId = localStorage.getItem("userId");
  const isLoggedIn = !!token;      // true if token exists
  // Fetch apartment
  useEffect(() => {
    api.get(`/apartments/${id}`)
      .then(res => setApartment(res.data))
      .catch(() => alert("Error loading apartment"));
  }, [id]);

  // Fetch reviews
  useEffect(() => {
    api.get(`/reviews/${id}`)
      .then(res => setReviews(res.data))
      .catch(() => alert("Error loading reviews"));
  }, [id]);

  // Delete apartment (only shown if logged in)
  const handleDeleteApartment = async () => {
    if (!window.confirm("Delete this apartment?")) return;
    try {
      await api.delete(`/apartments/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert("Apartment deleted!");
      navigate("/apartments");
    } catch {
      alert("Error deleting apartment");
    }
  };

  // Submit review (only if logged in)
  const handleReviewSubmit = async e => {
    e.preventDefault();
    try {
      await api.post(
        "/reviews",
        { apartment: id, rating: selectedRating, comment: reviewText },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      // re-fetch reviews
      const res = await api.get(`/reviews/${id}`);
      setReviews(res.data);
      setSelectedRating(5);
      setReviewText("");
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Error submitting review");
    }
  };


  if (!apartment) return <div>Loading...</div>; // show loading state while fetching data


  // displays the apartment image and its details like title, location, rent, beds, baths
  return (
    <div className="details-container">
      <h1 className="Title">Apartment Details</h1>
      <img src={apartment.image} alt={apartment.title} className="details-image" />
      <div className="details-info">
        <p><b>Title:</b> {apartment.title}</p>
        <p><b>Location:</b> {apartment.location}</p>
        <p><b>Rent:</b> {apartment.rent}</p>
        <p><b>Beds:</b> {apartment.beds}</p>
        <p><b>Baths:</b> {apartment.baths}</p>
        <p><b>Size:</b> {apartment.size}</p>

        {/* Delete Apartment button only for logged‐in users */}
        {isLoggedIn && (
          <button className="delete-btn" onClick={handleDeleteApartment}>
            Delete Apartment
          </button>
        )}
      </div>

      {/* Reviews Section */}
      <div className="reviews-section">
        <h2>Reviews</h2>

        {reviews.length === 0
          ? <p>No reviews yet.</p>
          : reviews.map(r => (
              <div key={r._id} className="review-card">
                <strong>{r.user.email}</strong> — {r.rating} ⭐
                <p>{r.comment}</p>
                <small>{new Date(r.createdAt).toLocaleString()}</small>

                {/* Delete Review button only for the review’s author */}
                {isLoggedIn && r.user._id === userId && (
                  <button
                    className="delete-review-btn"
                    onClick={async () => {
                      if (!window.confirm("Delete your review?")) return;
                      try {
                        await api.delete(`/reviews/${r._id}`, {
                          headers: { Authorization: `Bearer ${token}` }
                        });
                        setReviews(rs => rs.filter(x => x._id !== r._id));
                      } catch (e) {
                        alert(e.response?.data?.message || "Error deleting review");
                      }
                    }}
                  >
                    Delete
                  </button>
                )}
              </div>
            ))
        }

        {/* Review form only for logged‐in users */}
        {isLoggedIn && (
          <form onSubmit={handleReviewSubmit} className="review-form">
            <label>
              Rating:
              <select
                value={selectedRating}
                onChange={e => setSelectedRating(+e.target.value)}
              >
                {[1,2,3,4,5].map(n => (
                  <option key={n} value={n}>{n}</option>
                ))}
              </select>
            </label>

            <label>
              Comment:
              <textarea
                value={reviewText}
                onChange={e => setReviewText(e.target.value)}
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
