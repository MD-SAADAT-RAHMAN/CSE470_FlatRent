// src/components/RoleGuard.js
import { useAuth } from '../context/AuthContext';

export default function RoleGuard({ roles = [], children }) {
    const { user } = useAuth();
    const role = user?.role;
    if (!roles.includes(role)) return null;
    return children;
}
