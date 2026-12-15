
import { createContext, useState, useEffect } from "react";
import API_URL from "../services/api";

export const AdminAuthContext = createContext();

export function AdminAuthProvider({ children }) {
    const [admin, setAdmin] = useState(null);
    const [loading, setLoading] = useState(true);

    // Restore admin session
    useEffect(() => {
        const checkAdminAuth = async () => {
            try {
                const response = await fetch(
                    `${API_URL}/auth/admin/me`,
                    {
                        credentials: "include",
                    }
                );

                if (response.status === 401) {
                    setAdmin(null);
                    return;
                }

                if (!response.ok) {
                    throw new Error("Admin authentication check failed");
                }

                const data = await response.json();
                setAdmin(data.admin || null);

            } catch (error) {
                console.error("Admin auth error:", error);
                setAdmin(null);

            } finally {
                setLoading(false);
            }
        };

        checkAdminAuth();
    }, []);

    // Admin Logout
    const logoutAdmin = async () => {
        try {
            const response = await fetch(
                `${API_URL}/auth/admin/logout`,
                {
                    method: "POST",
                    credentials: "include",
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Logout failed");
            }

            setAdmin(null);
            return true;

        } catch (error) {
            console.error("Admin logout error:", error);
            return false;
        }
    };

    return (
        <AdminAuthContext.Provider
            value={{
                admin,
                setAdmin,
                logoutAdmin,
                loading
            }}
        >
            {children}
        </AdminAuthContext.Provider>
    );
}
