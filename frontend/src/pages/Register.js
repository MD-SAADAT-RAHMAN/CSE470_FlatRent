import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../services/api';
import './Register.css';  // Import your CSS for styling

export default function Register() {
    const nav = useNavigate();
    const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '', role: 'buyer' });
    const [err, setErr] = useState('');

    // Handle form submission
    const handleSubmit = async (e) => {
        e.preventDefault();
        setErr('');

        // Check if passwords match
        if (form.password !== form.confirmPassword) {
            setErr('Passwords do not match!');
            return;
        }

        try {
            // Send POST request to register user
            await api.post('/auth/register', form);

            // Navigate to login page after successful registration
            nav('/login');
        } catch (error) {
            setErr(error.response?.data?.message || 'Error registering user!');
        }
    };

    // Render the registration form
    return (
        <div className="register-container">
            <h2>Register</h2>
            {err && <p className="error">{err}</p>}  {/* Show error message */}
            <form onSubmit={handleSubmit}>
                <input
                    placeholder="Name"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    required
                />
                <input
                    type="email"
                    placeholder="Email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    required
                />
                <input
                    type="password"
                    placeholder="Password"
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    required
                />
                <input
                    type="password"
                    placeholder="Confirm Password"
                    value={form.confirmPassword}
                    onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                    required
                />
                <select
                    value={form.role}
                    onChange={(e) => setForm({ ...form, role: e.target.value })}
                >
                    <option value="buyer">Buyer</option>
                    <option value="seller">Seller</option>
                </select>
                <button type="submit">Create account</button>
            </form>
            <p>
                Have an account? <Link to="/login">Login</Link>
            </p>
        </div>
    );
}
