// frontend/src/pages/Register.js

import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../services/api';
import './Register.css';
// Optional: show your logo above the form
import { ReactComponent as Logo } from '../assets/logo.svg';

export default function Register() {
    const nav = useNavigate();

    const [form, setForm] = useState({
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
        role: 'buyer',
    });

    const [err, setErr] = useState('');
    const [adminAvailable, setAdminAvailable] = useState(false);

    useEffect(() => {
        (async () => {
            try {
                const { data } = await api.get('/auth/admin-available');
                setAdminAvailable(Boolean(data?.available));
            } catch (_) {
                setAdminAvailable(false);
            }
        })();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErr('');

        if (form.password !== form.confirmPassword) {
            setErr('Passwords do not match!');
            return;
        }

        try {
            await api.post('/auth/register', form);
            nav('/login');
        } catch (error) {
            setErr(error.response?.data?.message || 'Error registering user!');
        }
    };

    // --- Role segmented control wiring (drives the animated pill via CSS vars) ---
    const roles = adminAvailable ? ['buyer', 'seller', 'admin'] : ['buyer', 'seller'];
    const idx = roles.indexOf(form.role);
    const count = roles.length;

    function handleKeyDown(e) {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        e.preventDefault();
        const dir = e.key === 'ArrowRight' ? 1 : -1;
        const next = (idx + dir + count) % count;
        setForm({ ...form, role: roles[next] });
    }

    return (
        <div className="register-page">
            <div className="register-logo">
                <Logo className="register-logo-svg" />
                <span className="brand-fallback">FLATFINDER</span>
            </div>

            <section className="register-panel card">
                {err && (
                    <div className="register-error" role="alert">
                        {err}
                    </div>
                )}

                <form className="register-form" onSubmit={handleSubmit} noValidate>
                    <label className="reg-label" htmlFor="name">
                        NAME
                    </label>
                    <input
                        id="name"
                        className="reg-input"
                        placeholder="Your full name"
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        required
                    />

                    <label className="reg-label" htmlFor="email">
                        EMAIL
                    </label>
                    <input
                        id="email"
                        type="email"
                        className="reg-input"
                        placeholder="you@example.com"
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        required
                    />

                    <label className="reg-label" htmlFor="password">
                        PASSWORD
                    </label>
                    <input
                        id="password"
                        type="password"
                        className="reg-input"
                        placeholder="********"
                        value={form.password}
                        onChange={(e) => setForm({ ...form, password: e.target.value })}
                        required
                    />

                    <label className="reg-label" htmlFor="confirm">
                        CONFIRM PASSWORD
                    </label>
                    <input
                        id="confirm"
                        type="password"
                        className="reg-input"
                        placeholder="********"
                        value={form.confirmPassword}
                        onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                        required
                    />

                    <label className="reg-label">ROLE</label>
                    <div
                        className="role-toggle"
                        role="radiogroup"
                        aria-label="Select role"
                        onKeyDown={handleKeyDown}
                        // these drive the pill width & position (pure CSS animation)
                        style={{ ['--count']: count, ['--idx']: idx }}
                    >
                        {roles.includes('buyer') && (
                            <button
                                type="button"
                                role="radio"
                                aria-checked={form.role === 'buyer'}
                                className={`role-btn ${form.role === 'buyer' ? 'is-active' : ''}`}
                                onClick={() => setForm({ ...form, role: 'buyer' })}
                            >
                                Buyer
                            </button>
                        )}

                        {roles.includes('seller') && (
                            <button
                                type="button"
                                role="radio"
                                aria-checked={form.role === 'seller'}
                                className={`role-btn ${form.role === 'seller' ? 'is-active' : ''}`}
                                onClick={() => setForm({ ...form, role: 'seller' })}
                            >
                                Seller
                            </button>
                        )}

                        {roles.includes('admin') && (
                            <button
                                type="button"
                                role="radio"
                                aria-checked={form.role === 'admin'}
                                className={`role-btn ${form.role === 'admin' ? 'is-active' : ''}`}
                                onClick={() => setForm({ ...form, role: 'admin' })}
                                title="Only available until the first admin is created"
                            >
                                Admin
                            </button>
                        )}
                    </div>

                    {/* Keep a hidden input so the value still posts if you ever serialize the form */}
                    <input type="hidden" name="role" value={form.role} />

                    <button type="submit" className="register-submit">
                        CREATE ACCOUNT
                    </button>
                </form>
            </section>

            <div className="register-links">
                <span>Have an account?</span>
                <Link to="/login">LOG IN</Link>
            </div>
        </div>
    );
}
