// frontend/src/components/ApartmentCard.js
import React from 'react';
import { Link } from 'react-router-dom';
import './ApartmentCard.css';
import '../pages/ApartmentList.css'; // in ApartmentList.js
import './ApartmentCard.css'; // in ApartmentCard.js
import './FilterBar.css';     // in FilterBar.js



function ApartmentCard({ apartment }) {
    return (
        <Link
            to={`/apartments/${apartment._id}`}
            style={{ textDecoration: "none", color: "inherit" }}
        >
            <div className="apartment-card">
                <img src={apartment.image} alt={apartment.title} className="apartment-img" />
                <h3>{apartment.title}</h3>
                <p>{apartment.location}</p>
                <p>Rent: <b>{apartment.rent}</b></p>
                <p>{apartment.beds} Bed, {apartment.baths} Bath • {apartment.size}</p>
            </div>
        </Link>
    );
}

export default ApartmentCard;
