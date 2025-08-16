// src/components/RoleGuard.js
import { useAuth } from '../context/AuthContext';

export default function RoleGuard({ roles = [], children }) {
    const { role } = useAuth();
    if (!roles.includes(role)) return null; // render nothing if not allowed
    return children;
}
