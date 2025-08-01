// frontend/src/components/ApartmentCard.js
import React from "react";
import { Link } from "react-router-dom";
import "./ApartmentCard.css";

function ApartmentCard({ apartment }) {
    return (
        <Link to={`/apartments/${apartment._id}`} className="apartment-card-link">
            <div className="apartment-card">
                <img src={apartment.image} alt={apartment.title} />
                <h3>{apartment.title}</h3>
                <p>{apartment.location}</p>
                <p>Rent: <b>{apartment.rent}</b></p>
                <p>
                    {apartment.beds} Bed, {apartment.baths} Bath • {apartment.size}
                </p>
            </div>
        </Link>
    );
}

export default ApartmentCard;

