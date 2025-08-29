// src/components/FilterBar.js
import React from "react";
import "./FilterBar.css";
import './ApartmentCard.css'; // in ApartmentCard.js
import '../pages/ApartmentList.css'; // in ApartmentList.js


// FilterBar component for filtering apartments based on various criteria
// It includes inputs for location, beds, baths, rent, and size
function FilterBar({ filter, setFilter }) {
    // Default state for all filters
    const defaultFilter = {
        searchLocation: "",
        minBeds: "",
        minBaths: "",
        minRent: "",
        maxRent: "",
        minSize: "",
        maxSize: "",
    };


    // Controlled inputs for min beds, min baths, rent, size, etc.
    const handleChange = (e) => {
        setFilter({ ...filter, [e.target.name]: e.target.value });
    };
    // Reset all filters
    const handleReset = () => {
        setFilter(defaultFilter);
    };

    // Render the filter bar with inputs for each filter criteria
    // Each input is controlled by the filter state
    return (
        <div className="filter-bar">
            <input
                type="text"
                name="searchLocation"
                value={filter.searchLocation}
                onChange={handleChange}
                placeholder="Search by location"
            />
            <input
                type="number"
                name="minBeds"
                value={filter.minBeds}
                onChange={handleChange}
                placeholder="Min Beds"
                min={0} // Minimum number of beds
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
                placeholder="Min Rent (৳)"
                min={0}
            />
            <input
                type="number"
                name="maxRent"
                value={filter.maxRent}
                onChange={handleChange}
                placeholder="Max Rent (৳)"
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
            {/* Reset Button */}
            <button
                className="filter-reset-btn"
                type="button"
                onClick={handleReset}
                title="Reset all filters"
            >
                &#x21bb; Reset
            </button>
        </div>
    );
}

export default FilterBar;
