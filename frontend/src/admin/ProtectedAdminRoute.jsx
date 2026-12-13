
import { useContext } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { AdminAuthContext } from "../Context/AdminAuthContext";

export default function ProtectedAdminRoute() {
    const { admin, loading } = useContext(AdminAuthContext);

    if (loading) {
        return <h2>Checking Admin Authentication...</h2>;
    }

    if (!admin || admin.role !== "admin") {
        return <Navigate to="/admin/login" replace />;
    }

    return <Outlet />;
}
