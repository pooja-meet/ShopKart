import { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import "./AdminLogin.css";
import { useContext } from "react";
import { AdminAuthContext } from "../../../Context/AdminAuthContext";
const API_URL = `${import.meta.env.VITE_API_URL}/auth`;

export default function AdminLogin() {
    const navigate = useNavigate();
    const { setAdmin } = useContext(AdminAuthContext);
    const [formData, setFormData] = useState({
        email: "",
        password: ""
    });

    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            setLoading(true);

            const response = await fetch(`${API_URL}/admin/login`, {
                method: "POST",
                credentials: "include",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(formData)
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Admin login failed");
            }

            if (result.admin?.role !== "admin") {
                throw new Error("Admin account required");
            }

            setAdmin(result.admin);

            toast.success("Admin login successful!");
            navigate("/admin");

        } catch (error) {
            toast.error(error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="admin-login-page">
            <form className="admin-login-form" onSubmit={handleSubmit}>
                <h2>Admin Login</h2>
                <p>Sign in to manage ShopKart</p>

                <div className="form-group">
                    <label>Email Address</label>
                    <input
                        type="email"
                        name="email"
                        placeholder="Enter admin email"
                        value={formData.email}
                        onChange={handleChange}
                        required
                    />
                </div>

                <div className="form-group">
                    <label>Password</label>
                    <input
                        type="password"
                        name="password"
                        placeholder="Enter admin password"
                        value={formData.password}
                        onChange={handleChange}
                        required
                    />
                </div>

                <button type="submit" disabled={loading}>
                    {loading ? "Logging in..." : "Login as Admin"}
                </button>
            </form>
        </div>
    );
}
