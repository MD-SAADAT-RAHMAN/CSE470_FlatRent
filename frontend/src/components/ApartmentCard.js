// frontend/src/components/ApartmentCard.js
import React from "react";
import { Link } from "react-router-dom";
import FavoriteButton from "./FavoriteButton";
import "./ApartmentCard.css";

function ApartmentCard({ apartment }) {
    if (!apartment) return null;

    const imageSrc =
        apartment.image && apartment.image.trim()
            ? apartment.image
            : "/img/placeholder.jpg"; // put a placeholder here (public/img/placeholder.jpg)

    return (
        <div className="apartment-card">
            {/* Make only the image clickable */}
            <Link
                to={`/apartments/${apartment._id}`}
                className="apartment-card-link"
                aria-label={`View ${apartment.title}`}
            >
                <img src={imageSrc} alt={apartment.title || "Apartment"} />
            </Link>

            {/* Title + heart row */}
            <div className="apartment-card-top">
                <Link to={`/apartments/${apartment._id}`} className="title-link">
                    <h3>{apartment.title || "Untitled"}</h3>
                </Link>
                <FavoriteButton apartmentId={apartment._id} />
            </div>

            <p>{apartment.location || "—"}</p>
            <p>
                Rent: <b>{apartment.rent || "—"}</b>
            </p>
            <p>
                {apartment.beds ?? "—"} Bed, {apartment.baths ?? "—"} Bath • {apartment.size || "—"}
            </p>
        </div>
    );
}

export default ApartmentCard;
