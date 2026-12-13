import { Outlet } from "react-router-dom";
import Navbar from "../customerNavbar/Navbar";
import CustomerFooter from "../customerFooter/CustomerFooter";
import "./CustomerLayout.css";

export default function CustomerLayout() {
    return (
        <div className="customer-layout">
            <Navbar />

            <main className="customer-main">
                <Outlet />
            </main>

            <CustomerFooter />
        </div>
    );
}