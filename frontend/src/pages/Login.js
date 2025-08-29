// frontend/src/pages/Login.js
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import Notification from '../components/Notification';
import './Login.css';
import { ReactComponent as Logo } from '../assets/logo.svg';

export default function Login() {
    const { login } = useAuth();
    const navigate = useNavigate();
    const [form, setForm] = useState({ email: '', password: '' });
    const [err, setErr] = useState('');
    const [notification, setNotification] = useState({ visible: false, message: '', type: 'info' });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErr('');
        try {
            const res = await api.post('/auth/login', form);
            const { token, user } = res.data;
            login({ token, user });
            window.dispatchEvent(new Event('authChange'));

            // Show beautiful success notification
            setNotification({
                visible: true,
                message: `Welcome back, ${user.name || user.email}! 🎉`,
                type: 'success'
            });

            // Navigate after a short delay to show the notification
            setTimeout(() => {
                navigate('/apartments');
            }, 1500);
        } catch (error) {
            console.error('Error logging in:', error);
            setErr(error.response?.data?.message || 'Invalid credentials!');
        }
    };

    return (
        <div className="login-page">
            <Notification
                visible={notification.visible}
                message={notification.message}
                type={notification.type}
                onClose={() => setNotification({ ...notification, visible: false })}
            />
            {/* Top logo (use your SVG if available, otherwise text fallback) */}
            <div className="login-logo">
                <Logo className="login-logo-svg" />
                <span className="brand-fallback">FLATFINDER</span>
            </div>

            <section className="login-panel card">
                <form className="login-form" onSubmit={handleSubmit} noValidate>
                    <label className="login-label" htmlFor="email">EMAIL</label>
                    <input
                        id="email"
                        type="email"
                        className="login-input"
                        placeholder="you@example.com"
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        required
                    />

                    <div className="login-row">
                        <label className="login-label" htmlFor="password">PASSWORD</label>
                        <Link to="/forgot" className="login-forgot">FORGOT?</Link>
                    </div>
                    <input
                        id="password"
                        type="password"
                        className="login-input"
                        placeholder="********"
                        value={form.password}
                        onChange={(e) => setForm({ ...form, password: e.target.value })}
                        required
                    />

                    {err && <div className="login-error" role="alert">{err}</div>}

                    <button type="submit" className="login-submit">LOG IN</button>
                </form>


            </section>
            <div className="login-links">
                <Link to="/register">CREATE AN ACCOUNT</Link>
                <span className="dot">•</span>
                <Link to="/help">TROUBLE LOGGING IN?</Link>
            </div>
        </div>
    );
}
