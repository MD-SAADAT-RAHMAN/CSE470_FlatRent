// frontend/src/pages/Login.js
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext'; // Import AuthContext to manage user state
import './Login.css'; // Import your CSS for styling

export default function Login() {
    const { login } = useAuth();  // Use login from AuthContext
    const navigate = useNavigate();
    const [form, setForm] = useState({ email: '', password: '' });
    const [err, setErr] = useState('');

    // Function to handle form submission
    const handleSubmit = async (e) => {
        e.preventDefault();
        setErr('');

        try {
            // Send the POST request to backend '/auth/login' route
            const response = await api.post('/auth/login', form);
            const { token, user } = response.data;  // Destructure token and user data

            // Store the token and user data in the AuthContext (instead of localStorage)
            login({ token, user });

            // Optional: You can dispatch an event for other components to listen for auth change
            window.dispatchEvent(new Event('authChange'));

            alert('Login successful!');
            navigate('/apartments');  // Redirect to apartments page after successful login
        } catch (error) {
            console.error('Error logging in:', error);
            setErr(error.response?.data?.message || 'Invalid credentials!');
        }
    };

    // Render the login form
    return (
        <div className="login-container">
            <h2>Login</h2>
            <form onSubmit={handleSubmit}>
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
                <button type="submit">Login</button>
            </form>
            {err && <p className="error">{err}</p>}  {/* Show error message */}
            <p>Don't have an account? <a href="/register">Register here</a></p>
        </div>
    );
}
