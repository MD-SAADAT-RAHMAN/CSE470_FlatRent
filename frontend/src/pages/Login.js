// frontend/src/pages/Login.js
import React, { useState } from 'react';
import api from '../services/api';
import { useNavigate } from 'react-router-dom';
import './Login.css';

// This component handles user login, navigate allowing users to log in with their email and password
function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const navigate = useNavigate();

    // Function to handle after form submission
    const handleSubmit = async (e) => {
        e.preventDefault(); // stop page from refreshing
        try {
            // Send POST request to the backend's /login route
            const response = await api.post('/login', { email, password });

            // Store the JWT token in localStorage
            localStorage.setItem('token', response.data.token); // saves token in localStorage for later use
            localStorage.setItem('userEmail', email); // saves user email in localStorage
            localStorage.setItem('userId', response.data.userId); // saves user ID in
            window.dispatchEvent(new Event("authChange")); // Dispatch an event to notify other components of authentication change it helps to update the UI accordingly after login

            alert('Login successful!');
            navigate('/apartments');  // Redirect to apartments page after login
        } catch (error) {
            console.error('Error logging in:', error);
            alert('Invalid credentials!');
        }
    };

    // Render the login form
    // It includes fields for email and password, and a submit button
    return (
        <div className="login-container">
            <h2>Login</h2>
        <form onSubmit={handleSubmit}>
            <input
                type="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
            />
            <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
            />
            <button type="submit">Login</button>
        </form>
        <p>Don't have an account? <a href="/register">Register here</a></p>
        </div>
    );
}

export default Login;
