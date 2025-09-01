// frontend/src/pages/Login.js

import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import './Login.css';
// Optional logo
import { ReactComponent as Logo } from '../assets/logo.svg';

export default function Login() {
    const nav = useNavigate();
    const { login } = useAuth();
    const [form, setForm] = useState({ email: '', password: '' });
    const [err, setErr] = useState('');
    const [loading, setLoading] = useState(false);

    const submit = async (e) => {
        e.preventDefault();
        setErr('');
        try {
            setLoading(true);
            const { data } = await api.post('/auth/login', form);

            if (data?.token) {
                // Update the authentication context
                login(data);
                // Navigate to home page
                nav('/');
            } else {
                setErr('Login failed: No token received');
            }
        } catch (error) {
            setErr(error.response?.data?.message || 'Invalid email or password.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-page">
            <div className="login-logo">
                <Logo className="login-logo-svg" />
                <span className="brand-fallback">FLATFINDER</span>
            </div>

            <section className="login-panel">
                {err && <div className="login-error" role="alert">{err}</div>}

                <form className="login-form" onSubmit={submit} noValidate>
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
                        <Link className="login-forgot" to="/forgot-password">Forgot?</Link>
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

                    <button type="submit" className="login-submit" disabled={loading}>
                        {loading ? 'SIGNING IN…' : 'SIGN IN'}
                    </button>
                </form>
            </section>

            <div className="login-links">
                <span>New here?</span>
                <Link to="/register">Create an account</Link>
                <span className="dot">•</span>
                <Link to="/">Back to Home</Link>
            </div>
        </div>
    );
}
