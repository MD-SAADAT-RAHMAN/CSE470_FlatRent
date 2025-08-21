// frontend/src/pages/AddApartment.js
import React, { useState } from 'react';
import './AddApartment.css';
import api from '../services/api';

function AddApartment() {
  const [form, setForm] = useState({
    title: '', location: '', rent: '', beds: '', baths: '', size: '', image: ''
  });

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async e => {
    e.preventDefault();
    try {
      await api.post('/apartments', form);
      alert('Apartment added!');
      setForm({ title: '', location: '', rent: '', beds: '', baths: '', size: '', image: '' });
    } catch (err) {
      alert('Error adding apartment');
    }
  };

  return (
    <div className="addapt-hero">{/* background + centering */}
      <div className="form-container">
        <form onSubmit={handleSubmit}>
          <h2 className="Title">Add Apartment</h2>
          {["title", "location", "rent", "beds", "baths", "size", "image"].map(f => (
            <input
              key={f}
              type="text"
              name={f}
              value={form[f]}
              onChange={handleChange}
              placeholder={f.charAt(0).toUpperCase() + f.slice(1)}
              required
            />
          ))}
          <button type="submit">Add Apartment</button>
        </form>
      </div>
    </div>
  );
}
export default AddApartment;
