// frontend/src/pages/Login.js
import React, { useState } from 'react';
import api from '../services/api';  // Axios instance
import { useNavigate } from 'react-router-dom';
import './Login.css';  // Import your CSS for styling

function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            // Send POST request to the backend's /login route
            const response = await api.post('/login', { email, password });

            // Store the JWT token in localStorage
            localStorage.setItem('token', response.data.token);
            localStorage.setItem('userEmail', email);
            window.dispatchEvent(new Event("authChange"));

            alert('Login successful!');
            navigate('/apartments');  // Redirect to apartments page after login
        } catch (error) {
            console.error('Error logging in:', error);
            alert('Invalid credentials!');
        }
    };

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
