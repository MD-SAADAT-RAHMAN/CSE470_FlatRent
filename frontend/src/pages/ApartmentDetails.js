import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../services/api";
import "./ApartmentDetails.css";

function ApartmentDetails() {
  const { id } = useParams();
  const [apartment, setApartment] = useState(null);

  useEffect(() => {
    api.get(`/apartments/${id}`).then(res => setApartment(res.data));
  }, [id]);

  if (!apartment) return <div>Loading...</div>;

  return (
    <div className="details-container">
        <h1>Apartment Details</h1>
      <img src={apartment.image} alt={apartment.title} className="details-image" />
        <div className="details-info">
        <h2>Apartment Details</h2>
        <p><b>Title:</b> {apartment.title}</p>
        <p><b>Location:</b> {apartment.location}</p>
        <p><b>Rent:</b> {apartment.rent}</p>
        <p><b>Beds:</b> {apartment.beds}</p>
        <p><b>Baths:</b> {apartment.baths}</p>
        <p><b>Size:</b> {apartment.size}</p>
        </div>
      {/* <h2>{apartment.title}</h2>
      <p><b>Location:</b> {apartment.location}</p>
      <p><b>Rent:</b> {apartment.rent}</p>
      <p><b>Beds:</b> {apartment.beds}</p>
      <p><b>Baths:</b> {apartment.baths}</p>
      <p><b>Size:</b> {apartment.size}</p> */}
    </div>
  );
}

export default ApartmentDetails;
