// frontend/src/components/ApartmentCard.js

import React from "react";
import { Link } from "react-router-dom"; // Import Link for navigation which helps in routing
import "./ApartmentCard.css";

// ApartmentCard component to display individual apartment details
// It receives an apartment object as a prop and displays its details
function ApartmentCard({ apartment }) {
    // Check if apartment exists and if image exists to prevent errors
    const imageSrc = apartment?.image ? apartment.image : 'default-image.jpg'; // Fallback image

    return (
        <Link to={`/apartments/${apartment._id}`} className="apartment-card-link">
            <div className="apartment-card">
                {/* Render the image with a fallback if apartment.image is missing */}
                <img src={imageSrc} alt={apartment?.title || 'Apartment'} />

                <h3>{apartment?.title || 'Loading...'}</h3>
                <p>{apartment?.location || 'Location loading...'}</p>
                <p>
                    Rent: <b>{apartment?.rent || 'Loading...'}</b>
                </p>
                <p>
                    {apartment?.beds} Bed, {apartment?.baths} Bath • {apartment?.size}
                </p>
            </div>
        </Link> // Link wraps the card to make it clickable and navigates to the apartment details page
    );
}

export default ApartmentCard;
