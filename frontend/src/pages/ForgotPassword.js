import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { ReactComponent as Logo } from '../assets/logo.svg';
import './ForgotPassword.css';

export default function ForgotPassword() {
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setMessage('');

        try {
            await api.post('/auth/forgot-password', { email });
            setMessage('Password reset instructions have been sent to your email.');
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to send reset email. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="forgot-password-page">
            <div className="forgot-password-logo">
                <Logo className="forgot-password-logo-svg" />
                <span className="brand-fallback">FLATFINDER</span>
            </div>

            <section className="forgot-password-panel">
                <h1 className="forgot-password-title">Reset Password</h1>
                <p className="forgot-password-description">
                    Enter your email address and we'll send you instructions to reset your password.
                </p>

                {message && (
                    <div className="forgot-password-success" role="alert">
                        {message}
                    </div>
                )}

                {error && (
                    <div className="forgot-password-error" role="alert">
                        {error}
                    </div>
                )}

                <form className="forgot-password-form" onSubmit={handleSubmit} noValidate>
                    <label className="forgot-password-label" htmlFor="email">
                        EMAIL ADDRESS
                    </label>
                    <input
                        id="email"
                        type="email"
                        className="forgot-password-input"
                        placeholder="you@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />

                    <button
                        type="submit"
                        className="forgot-password-submit"
                        disabled={loading}
                    >
                        {loading ? 'SENDING...' : 'SEND RESET LINK'}
                    </button>
                </form>
            </section>

            <div className="forgot-password-links">
                <Link to="/login">Back to Login</Link>
                <span className="dot">•</span>
                <Link to="/">Back to Home</Link>
            </div>
        </div>
    );
}
