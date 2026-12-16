
import { useState } from "react";
import { NavLink } from "react-router-dom";
import { FiMenu, FiX } from "react-icons/fi";
import "./AdminSidebar.css";

export default function AdminSidebar() {
    const [menuOpen, setMenuOpen] = useState(false);

    const closeMenu = () => setMenuOpen(false);

    return (
        <>
            {/* Hamburger button */}
            <button
                type="button"
                className={`sidebar-toggle ${menuOpen ? "hidden" : ""}`}
                onClick={() => setMenuOpen(!menuOpen)}
                aria-label="Open sidebar"
                aria-expanded={menuOpen}
            >
                <FiMenu />
            </button>

            {/* Overlay */}
            {menuOpen && (
                <div
                    className="sidebar-overlay"
                    onClick={closeMenu}
                />
            )}

            <aside className={`admin-sidebar ${menuOpen ? "open" : ""}`}>

                <div className="sidebar-header">
                    <h2 className="admin-logo">ShopKart</h2>

                    {/* Only one close button */}
                    <button
                        type="button"
                        className="sidebar-close"
                        onClick={closeMenu}
                        aria-label="Close sidebar"
                    >
                        <FiX />
                    </button>
                </div>

                <nav className="admin-menu">

                    <NavLink to="/admin" end onClick={closeMenu}>
                        Dashboard
                    </NavLink>

                    <NavLink
                        to="/admin/categories/import"
                        onClick={closeMenu}
                        className={({ isActive }) => isActive ? "active" : ""}
                    >
                        Import Category
                    </NavLink>

                    <NavLink
                        to="/admin/categories/add"
                        onClick={closeMenu}
                        className={({ isActive }) => isActive ? "active" : ""}
                    >
                        Add Category
                    </NavLink>

                    <NavLink
                        to="/admin/categories"
                        end
                        onClick={closeMenu}
                        className={({ isActive }) => isActive ? "active" : ""}
                    >
                        Manage Category
                    </NavLink>

                    <NavLink to="/admin/add-product" onClick={closeMenu}>
                        Add Product
                    </NavLink>

                    <NavLink to="/admin/products" onClick={closeMenu}>
                        Manage Products
                    </NavLink>

                    <NavLink to="/admin/orders" onClick={closeMenu}>
                        Manage Orders
                    </NavLink>
                </nav>

            </aside>
        </>
    );
}
