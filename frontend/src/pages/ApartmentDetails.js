// frontend/src/pages/ApartmentDetails.js
import React, { useEffect, useState } from "react";  // useeffet to fetch data and useState to store apartment details
import { useNavigate, useParams } from "react-router-dom"; // useParams to get the apartment ID from the URL
import api from "../services/api"; // custom Axios instance for backend requests
import "./ApartmentDetails.css";


// define the ApartmentDetails component
// this component fetches and displays the details of a specific apartment
function ApartmentDetails() {
  const { id } = useParams(); // useParams hook to get the apartment ID from the URL and save it in id variable
  const [apartment, setApartment] = useState(null); // state to hold the apartment details, initialized to null and set it in appartment variable
  const navigate = useNavigate();

  const [reviews, setReviews] = useState([]);
  const [selectedRating, setSelectedRating] = useState(5);
  const [reviewText, setReviewText] = useState("");

  // — fetch apartment details once on mount/id change —
  useEffect(() => {
    api.get(`/apartments/${id}`).then(res => setApartment(res.data)); // fetch apartment details by ID and set it to state in setApartment
  }, [id]);

  // — fetch reviews once on mount/id change —
  useEffect(() => {
    api.get(`/reviews/${id}`)
      .then(res => setReviews(res.data))
      .catch(() => alert("Error loading reviews"));
  }, [id]);

  const handleDelete = async () => {
    if (!window.confirm("Are you sure you want to delete this apartment?")) return;

    try {
      await api.delete(`/apartments/${apartment._id}`); // delete the apartment by ID
      alert("Apartment deleted!");
      navigate("/apartments"); // Go back to the apartments list
    } catch (err) {
      alert("Error deleting apartment");
    }
  };
  // — NEW: submit a review —
  const handleReviewSubmit = async e => {
  e.preventDefault();
  const token = localStorage.getItem("token");
  try {
    await api.post(
      "/reviews",
      { apartment: id, rating: selectedRating, comment: reviewText },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    // re-fetch all reviews, so the new one comes back populated
    const res = await api.get(`/reviews/${id}`);
    setReviews(res.data);
    // reset form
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
        <button className="delete-btn" onClick={handleDelete}>
          Delete Apartment
        </button>
        {/* --- NEW: Reviews Section --- */}
        <div className="reviews-section">
          <h2>Reviews</h2>

          {/* list existing reviews */}
          {reviews.length === 0
            ? <p>No reviews yet.</p>
            : reviews.map(r => (
              <div key={r._id} className="review-card">
                <strong>{r.user.email}</strong> — {r.rating} ⭐
                <p>{r.comment}</p>
                <small>{new Date(r.createdAt).toLocaleString()}</small>
              </div>
            ))
          }

          {/* review submission form */}
          {localStorage.getItem('token') && (
            <form onSubmit={handleReviewSubmit} className="review-form">
              <label>
                Rating:
                <select
                  value={selectedRating}
                  onChange={e => setSelectedRating(+e.target.value)}
                >
                  {[1, 2, 3, 4, 5].map(n => (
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
    </div>
  );
}

export default ApartmentDetails;
