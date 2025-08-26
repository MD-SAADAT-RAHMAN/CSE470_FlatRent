// src/components/PrivateRoute.js
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function PrivateRoute({ children, roles }) {
  const { isAuthed, user, hydrated } = useAuth();
  if (!hydrated) return null; // prevent flicker/redirect before state loads
  if (!isAuthed) return <Navigate to="/login" replace />;
  if (roles && roles.length > 0) {
    const role = user?.role;
    if (!roles.includes(role)) return <Navigate to="/login" replace />;
  }
  return children;
}
