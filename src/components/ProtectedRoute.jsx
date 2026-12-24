import {Navigate} from "react-router-dom";
import {useAuth} from "../context/AuthContext";

export default function ProtectedRoute({children, adminOnly = false}) {
    const {userId, profile, loading} = useAuth();

    if (loading) return null;
    if (!userId) return <Navigate to="/login" replace />;
    if (adminOnly && profile?.role !== "admin") return <Navigate to="/" replace />;
    
    return children;
}