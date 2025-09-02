// frontend/src/components/ApartmentCard.js
import React from 'react';
import { Link } from 'react-router-dom';
import './ApartmentCard.css';

export default function ApartmentCard({ apartment, forceReveal = false }) {
    const rentalUnits =
        typeof apartment.availableRentalUnits === 'number'
            ? apartment.availableRentalUnits
            : (typeof apartment.unitsAvailable === 'number' ? apartment.unitsAvailable : 0);

    const getAvailabilityBadge = () => {
        if (rentalUnits <= 0) {
            return <span className="availability-badge out-of-stock">Out of Stock</span>;
        } else if (rentalUnits <= 2) {
            return <span className="availability-badge limited">Limited ({rentalUnits} left)</span>;
        } else {
            return <span className="availability-badge available">Available</span>;
        }
    };

    const getAvailabilityClass = () => {
        if (rentalUnits <= 0) return 'out-of-stock';
        if (rentalUnits <= 2) return 'limited';
        return 'available';
    };

    return (
        <Link to={`/apartments/${apartment._id}`} className={`apartment-card ${getAvailabilityClass()}`}>
            <div className="card-image">
                <img src={apartment.image || '/placeholder.jpg'} alt={apartment.title} />
                <div className="badge-stack">
                    {apartment.tag && apartment.tag !== 'FEATURED' && (
                        <span className="tag-badge">{apartment.tag}</span>
                    )}
                    {apartment.isFeatured && <span className="featured-badge">Featured</span>}
                    {getAvailabilityBadge()}
                    {forceReveal && apartment.status && (
                        <span className={`status-badge ${apartment.status}`}>{apartment.status}</span>
                    )}
                </div>
            </div>

            <div className="card-content">
                <h3 className="card-title">{apartment.title}</h3>
                <p className="card-location">{apartment.location}</p>

                <div className="card-details">
                    <span className="rent">৳{apartment.rent}/month</span>
                    <span className="beds">{apartment.beds} bed{apartment.beds !== 1 ? 's' : ''}</span>
                    <span className="baths">{apartment.baths} bath{apartment.baths !== 1 ? 's' : ''}</span>
                    <span className="size">{apartment.size} sq ft</span>
                </div>

                {apartment.avgRating > 0 && (
                    <div className="card-rating">
                        <span className="stars">{'★'.repeat(Math.round(apartment.avgRating))}</span>
                        <span className="rating-text">{apartment.avgRating.toFixed(1)} ({apartment.ratingsCount || apartment.reviewsCount || 0} reviews)</span>
                    </div>
                )}

                {typeof rentalUnits === 'number' && (
                    <div className="stock-info">
                        <span className="stock-count">
                            {rentalUnits > 0 ? `${rentalUnits} unit${rentalUnits !== 1 ? 's' : ''} available` : 'No units available'}
                        </span>
                    </div>
                )}
            </div>
        </Link>
    );
}
