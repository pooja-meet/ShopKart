import { NavLink } from "react-router-dom";
import "./AdminSidebar.css";

export default function AdminSidebar() {
    return (
        <aside className="admin-sidebar">

            <h2 className="admin-logo">ShopKart</h2>

            <nav className="admin-menu">

                <NavLink to="/admin" end>
                    Dashboard
                </NavLink>

                <NavLink to="/admin/add-product">
                    Add Product
                </NavLink>

                <NavLink to="/admin/products">
                    Manage Products
                </NavLink>

                <NavLink to="/admin/orders">
                    Manage Orders
                </NavLink>

            </nav>

        </aside>
    );
}