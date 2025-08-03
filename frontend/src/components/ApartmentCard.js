// frontend/src/components/ApartmentCard.js
import React from "react";
import { Link } from "react-router-dom"; // Import Link for navigation which helps in routing
import "./ApartmentCard.css";

// ApartmentCard component to display individual apartment details
// It receives an apartment object as a prop and displays its details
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
        </Link> // Link wraps the card to make it clickable and navigates to the apartment details page
    );
}

export default ApartmentCard;

