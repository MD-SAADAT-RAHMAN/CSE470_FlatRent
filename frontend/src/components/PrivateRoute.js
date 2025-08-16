// src/components/PrivateRoute.js
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function PrivateRoute({ children }) {
  const { isAuthed } = useAuth();  // checks if user is authenticated

  // If not authenticated, navigate to login page
  return isAuthed ? children : <Navigate to="/login" replace />;
}
