// frontend/src/pages/AddApartment.js
import React, { useState } from 'react';
import './AddApartment.css';
import api from '../services/api';
import Notification from '../components/Notification';

function AddApartment() {
  const [form, setForm] = useState({
    title: '', location: '', rent: '', beds: '', baths: '', size: '', image: ''
  });
  const [notification, setNotification] = useState({ visible: false, message: '', type: 'info' });

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async e => {
    e.preventDefault();
    try {
      await api.post('/apartments', form);
      setNotification({
        visible: true,
        message: 'Apartment submitted successfully! It has been sent to admin for approval and will be visible to buyers once approved.',
        type: 'success'
      });
      setForm({ title: '', location: '', rent: '', beds: '', baths: '', size: '', image: '' });

      // Auto-hide notification after 5 seconds
      setTimeout(() => {
        setNotification(prev => ({ ...prev, visible: false }));
      }, 5000);
    } catch (err) {
      setNotification({
        visible: true,
        message: 'Error adding apartment. Please try again.',
        type: 'error'
      });

      // Auto-hide error notification after 3 seconds
      setTimeout(() => {
        setNotification(prev => ({ ...prev, visible: false }));
      }, 3000);
    }
  };

  return (
    <div className="addapt-hero">{/* background + centering */}
      <Notification
        visible={notification.visible}
        message={notification.message}
        type={notification.type}
        onClose={() => setNotification({ ...notification, visible: false })}
      />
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
