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

  useEffect(() => {
    api.get(`/apartments/${id}`).then(res => setApartment(res.data)); // fetch apartment details by ID and set it to state in setApartment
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
      </div>
    </div>
  );
}

export default ApartmentDetails;
