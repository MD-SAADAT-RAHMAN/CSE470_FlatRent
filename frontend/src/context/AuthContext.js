// frontend/src/context/AuthContext.js

import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [isAuthed, setIsAuthed] = useState(false);
    const [token, setToken] = useState(null);
    const [hydrated, setHydrated] = useState(false);

    useEffect(() => {
        const savedToken = localStorage.getItem('token');
        const savedUser = localStorage.getItem('user');

        if (savedToken && savedUser) {
            setToken(savedToken);
            try { setUser(JSON.parse(savedUser)); } catch (_) { setUser(null); }
            setIsAuthed(true);
        } else {
            setUser(null);
            setIsAuthed(false);
        }
        setHydrated(true);
    }, []);

    const login = (userData) => {
        setUser(userData.user);
        setToken(userData.token);
        setIsAuthed(true);

        // Save token and user to localStorage
        localStorage.setItem('token', userData.token);
        localStorage.setItem('user', JSON.stringify(userData.user));
    };

    const logout = () => {
        setUser(null);
        setToken(null);
        setIsAuthed(false);

        // Remove token and user from localStorage
        localStorage.removeItem('token');
        localStorage.removeItem('user');
    };

    return (
        <AuthContext.Provider value={{ isAuthed, user, token, login, logout, hydrated }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
