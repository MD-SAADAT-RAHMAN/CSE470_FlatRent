import React from "react";
import "./FilterBar.css";
import './ApartmentCard.css'; // in ApartmentCard.js
import '../pages/ApartmentList.css'; // in ApartmentList.js
import './ApartmentCard.css'; // in ApartmentCard.js
import './FilterBar.css';     // in FilterBar.js


function FilterBar({
    filter,
    setFilter
}) {
    // Controlled inputs for min beds, min baths, rent, size, etc.
    const handleChange = (e) => {
        setFilter({ ...filter, [e.target.name]: e.target.value });
    };

    return (
        <div className="filter-bar">
            <input
                type="number"
                name="minBeds"
                value={filter.minBeds}
                onChange={handleChange}
                placeholder="Min Beds"
                min={0}
            />
            <input
                type="number"
                name="minBaths"
                value={filter.minBaths}
                onChange={handleChange}
                placeholder="Min Baths"
                min={0}
            />
            <input
                type="number"
                name="minRent"
                value={filter.minRent}
                onChange={handleChange}
                placeholder="Min Rent"
                min={0}
            />
            <input
                type="number"
                name="maxRent"
                value={filter.maxRent}
                onChange={handleChange}
                placeholder="Max Rent"
                min={0}
            />
            <input
                type="number"
                name="minSize"
                value={filter.minSize}
                onChange={handleChange}
                placeholder="Min Size (sq ft)"
                min={0}
            />
            <input
                type="number"
                name="maxSize"
                value={filter.maxSize}
                onChange={handleChange}
                placeholder="Max Size (sq ft)"
                min={0}
            />
        </div>
    );
}

export default FilterBar;
