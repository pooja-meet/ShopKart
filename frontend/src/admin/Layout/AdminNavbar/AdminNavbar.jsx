
import { useContext } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { AdminAuthContext } from "../../../Context/AdminAuthContext";
import "./AdminNavbar.css";

export default function AdminNavbar() {
    const { admin, logoutAdmin } = useContext(AdminAuthContext);
    const navigate = useNavigate();

    const handleLogout = async () => {
        const success = await logoutAdmin();

        if (success) {
            toast.success("Admin logout successful!");
            navigate("/admin/login", { replace: true });
        } else {
            toast.error("Logout failed. Please try again.");
        }
    };

    return (
        <header className="admin-topbar">

            <h3 className="admin-page-title">Admin Panel</h3>

            <div className="admin-profile">
                <span className="admin-name">
                    {admin?.name || "Admin"}
                </span>

                <button
                    type="button"
                    className="admin-logout-btn"
                    onClick={handleLogout}
                >
                    Logout
                </button>
            </div>

        </header>
    );
}
