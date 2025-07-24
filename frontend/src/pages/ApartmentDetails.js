// frontend/src/pages/ApartmentDetails.js
import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../services/api';

function ApartmentDetails() {
    const { id } = useParams();
    const [apartment, setApartment] = useState(null);

    useEffect(() => {
        api.get(`/apartments/${id}`)
            .then(res => setApartment(res.data))
            .catch(err => setApartment(null));
    }, [id]);

    if (!apartment) {
        return (
            <div style={{ padding: "2rem" }}>
                <p>Loading or apartment not found.</p>
                <Link to="/apartments">Back to List</Link>
            </div>
        );
    }

    return (
        <div style={{ padding: "2rem" }}>
            <h2>{apartment.title}</h2>
            <img
                src={apartment.image}
                alt={apartment.title}
                style={{ width: "400px", height: "250px", objectFit: "cover", borderRadius: "10px", marginBottom: "1rem" }}
            />
            <p><b>Location:</b> {apartment.location}</p>
            <p><b>Rent:</b> {apartment.rent}</p>
            <p><b>Beds:</b> {apartment.beds}</p>
            <p><b>Baths:</b> {apartment.baths}</p>
            <p><b>Size:</b> {apartment.size}</p>
            <Link to="/apartments" style={{ marginTop: "1rem", display: "inline-block" }}>← Back to Apartment List</Link>
        </div>
    );
}

export default ApartmentDetails;
