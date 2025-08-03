// frontend/src/pages/Register.js
import React, { useState } from 'react';
import api from '../services/api';  // Axios instance
import { useNavigate } from 'react-router-dom';
import './Register.css';  // Import your CSS for styling

function Register() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const navigate = useNavigate();

    // Function to handle form submission
    const handleSubmit = async (e) => {
        e.preventDefault();
        // Check if passwords match
        if (password !== confirmPassword) {
            alert('Passwords do not match!');
            return;
        }

        try {
            // Send the POST request to the backends /register route
            await api.post('/register', { email, password });
            alert('Registration successful!');
            navigate('/login');  // Redirect to login page after registration
        } catch (error) {
            console.error('Error registering:', error);
            alert('Error registering user!');
        }
    };

    // Render the registration form
    return (
        <div className="register-container">
            <h2>Register</h2>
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
            <input
                type="password"
                placeholder="Confirm Password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
            />
            <button type="submit">Register</button>
        </form>
        <p>Already have an account? <a href="/login">Login here</a></p>
        </div>
    );
}

export default Register;
