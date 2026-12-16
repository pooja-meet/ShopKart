
import { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

import {
    FiLogOut,
    FiUser,
    FiShield,
    FiSun,
    FiMoon,
    FiBell,
    FiX
} from "react-icons/fi";

import { AdminAuthContext } from "../../../Context/AdminAuthContext";
import "./AdminNavbar.css";

export default function AdminNavbar() {
    const { admin, logoutAdmin } = useContext(AdminAuthContext);
    const navigate = useNavigate();

    const [theme, setTheme] = useState(
        () => localStorage.getItem("theme") || "light"
    );

    const [showNotifications, setShowNotifications] = useState(false);

    // Apply theme
    useEffect(() => {
        document.documentElement.setAttribute("data-theme", theme);
        localStorage.setItem("theme", theme);
    }, [theme]);

    const toggleTheme = () => {
        setTheme((prev) => prev === "light" ? "dark" : "light");
    };

    const handleLogout = async () => {
        const success = await logoutAdmin();

        if (success) {
            toast.success("Admin logout successful!");
            navigate("/admin/login", { replace: true });
        } else {
            toast.error("Logout failed. Please try again.");
        }
    };

    const adminName = admin?.name || "Admin";

    const getInitials = (name) => {
        return name
            .split(" ")
            .filter(Boolean)
            .slice(0, 2)
            .map((word) => word.charAt(0).toUpperCase())
            .join("");
    };

    return (
        <header className="admin-topbar">

            {/* Left Section */}
            <div className="admin-topbar-left">
                <div className="admin-title-icon">
                    <FiShield />
                </div>

                <div className="admin-title-content">
                    <h3>Admin Panel</h3>
                    <p>Manage your ShopKart store</p>
                </div>
            </div>

            {/* Right Section */}
            <div className="admin-topbar-right">

                {/* Theme Toggle */}
                <button
                    className="admin-icon-btn theme-toggle"
                    onClick={toggleTheme}
                    title={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
                    aria-label="Toggle theme"
                    type="button"
                >
                    {theme === "light" ? <FiMoon /> : <FiSun />}
                </button>

                {/* Notification */}
                <div className="notification-wrapper">

                    <button
                        className="admin-icon-btn notification-btn"
                        onClick={() => setShowNotifications((prev) => !prev)}
                        title="Notifications"
                        aria-label="Notifications"
                        aria-expanded={showNotifications}
                        type="button"
                    >
                        <FiBell />
                        <span className="notification-dot"></span>
                    </button>

                    {showNotifications && (
                        <div className="notification-dropdown">

                            <div className="notification-header">
                                <div>
                                    <h4>Notifications</h4>
                                    <p>Your latest updates</p>
                                </div>

                                <button
                                    type="button"
                                    className="notification-close"
                                    onClick={() => setShowNotifications(false)}
                                    aria-label="Close notifications"
                                >
                                    <FiX />
                                </button>
                            </div>

                            <div className="notification-empty">
                                <FiBell />
                                <h4>No notifications yet</h4>
                                <p>
                                    New store updates will appear here.
                                </p>
                            </div>

                        </div>
                    )}

                </div>

                {/* Profile */}
                <div className="admin-profile">

                    <div className="admin-avatar">
                        {getInitials(adminName) || <FiUser />}
                    </div>

                    <div className="admin-profile-info">
                        <span className="admin-name">
                            {adminName}
                        </span>

                        <span className="admin-role">
                            Store Administrator
                        </span>
                    </div>

                </div>

                <div className="admin-topbar-divider"></div>

                {/* Logout */}
                <button
                    className="admin-logout-btn"
                    onClick={handleLogout}
                    title="Logout"
                    aria-label="Logout"
                    type="button"
                >
                    <FiLogOut />
                    <span>Logout</span>
                </button>

            </div>
        </header>
    );
}
