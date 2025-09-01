import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../services/api';
import { ReactComponent as Logo } from '../assets/logo.svg';
import './ResetPassword.css';

export default function ResetPassword() {
    const { token } = useParams();
    const navigate = useNavigate();
    const [form, setForm] = useState({
        password: '',
        confirmPassword: ''
    });
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [tokenValid, setTokenValid] = useState(false);

    useEffect(() => {
        // Validate token on component mount
        validateToken();
    }, [token]);

    const validateToken = async () => {
        try {
            await api.get(`/auth/reset-password/${token}`);
            setTokenValid(true);
        } catch (err) {
            setError('Invalid or expired reset token. Please request a new password reset.');
            setTokenValid(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (form.password !== form.confirmPassword) {
            setError('Passwords do not match');
            return;
        }

        if (form.password.length < 6) {
            setError('Password must be at least 6 characters long');
            return;
        }

        setLoading(true);
        setError('');
        setMessage('');

        try {
            await api.post(`/auth/reset-password/${token}`, {
                password: form.password
            });
            setMessage('Password has been reset successfully! Redirecting to login...');
            setTimeout(() => {
                navigate('/login');
            }, 2000);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to reset password. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    if (!tokenValid && error) {
        return (
            <div className="reset-password-page">
                <div className="reset-password-logo">
                    <Logo className="reset-password-logo-svg" />
                    <span className="brand-fallback">FLATFINDER</span>
                </div>

                <section className="reset-password-panel">
                    <h1 className="reset-password-title">Invalid Reset Link</h1>
                    <div className="reset-password-error" role="alert">
                        {error}
                    </div>
                    <div className="reset-password-links">
                        <Link to="/forgot-password">Request New Reset Link</Link>
                        <span className="dot">•</span>
                        <Link to="/login">Back to Login</Link>
                    </div>
                </section>
            </div>
        );
    }

    return (
        <div className="reset-password-page">
            <div className="reset-password-logo">
                <Logo className="reset-password-logo-svg" />
                <span className="brand-fallback">FLATFINDER</span>
            </div>

            <section className="reset-password-panel">
                <h1 className="reset-password-title">Reset Your Password</h1>
                <p className="reset-password-description">
                    Enter your new password below.
                </p>

                {message && (
                    <div className="reset-password-success" role="alert">
                        {message}
                    </div>
                )}

                {error && (
                    <div className="reset-password-error" role="alert">
                        {error}
                    </div>
                )}

                <form className="reset-password-form" onSubmit={handleSubmit} noValidate>
                    <label className="reset-password-label" htmlFor="password">
                        NEW PASSWORD
                    </label>
                    <input
                        id="password"
                        type="password"
                        className="reset-password-input"
                        placeholder="Enter new password"
                        value={form.password}
                        onChange={(e) => setForm({ ...form, password: e.target.value })}
                        required
                        minLength="6"
                    />

                    <label className="reset-password-label" htmlFor="confirmPassword">
                        CONFIRM PASSWORD
                    </label>
                    <input
                        id="confirmPassword"
                        type="password"
                        className="reset-password-input"
                        placeholder="Confirm new password"
                        value={form.confirmPassword}
                        onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                        required
                        minLength="6"
                    />

                    <button
                        type="submit"
                        className="reset-password-submit"
                        disabled={loading}
                    >
                        {loading ? 'RESETTING...' : 'RESET PASSWORD'}
                    </button>
                </form>
            </section>

            <div className="reset-password-links">
                <Link to="/login">Back to Login</Link>
                <span className="dot">•</span>
                <Link to="/">Back to Home</Link>
            </div>
        </div>
    );
}
