import { Navigate } from "react-router-dom";
import { useSelector } from "react-redux";

export function RequireAuth({ children }) {
    const user = useSelector((s) => s.auth.user);
    return user ? children : <Navigate to="/login" />;
}

export function RequireAdmin({ children }) {
    const user = useSelector((s) => s.auth.user);
    return user?.is_admin ? children : <Navigate to="/" />;
}