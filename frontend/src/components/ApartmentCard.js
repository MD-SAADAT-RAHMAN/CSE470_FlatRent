// frontend/src/components/ApartmentCard.js
import React from 'react';
import { Link } from 'react-router-dom';
import './ApartmentCard.css';

export default function ApartmentCard({ apartment, forceReveal = false }) {
    const getAvailabilityBadge = () => {
        if (apartment.unitsAvailable <= 0) {
            return <span className="availability-badge out-of-stock">Out of Stock</span>;
        } else if (apartment.unitsAvailable <= 2) {
            return <span className="availability-badge limited">Limited ({apartment.unitsAvailable} left)</span>;
        } else {
            return <span className="availability-badge available">Available</span>;
        }
    };

    const getAvailabilityClass = () => {
        if (apartment.unitsAvailable <= 0) return 'out-of-stock';
        if (apartment.unitsAvailable <= 2) return 'limited';
        return 'available';
    };

    return (
        <Link to={`/apartments/${apartment._id}`} className={`apartment-card ${getAvailabilityClass()}`}>
            <div className="card-image">
                <img src={apartment.image || '/placeholder.jpg'} alt={apartment.title} />
                {getAvailabilityBadge()}
                {apartment.isFeatured && <span className="featured-badge">Featured</span>}
                {apartment.tag && <span className="tag-badge">{apartment.tag}</span>}
                {forceReveal && apartment.status && apartment.status !== 'approved' && (
                    <span className={`status-badge ${apartment.status}`}>{apartment.status}</span>
                )}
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

                {apartment.unitsAvailable !== undefined && (
                    <div className="stock-info">
                        <span className="stock-count">
                            {apartment.unitsAvailable > 0 ? `${apartment.unitsAvailable} unit${apartment.unitsAvailable !== 1 ? 's' : ''} available` : 'No units available'}
                        </span>
                    </div>
                )}
            </div>
        </Link>
    );
}
