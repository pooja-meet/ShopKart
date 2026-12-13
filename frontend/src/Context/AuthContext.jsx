import { createContext, useState, useEffect, useContext } from "react";

export const AuthContext = createContext();

import API_URL from "../services/api";

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // Check existing login session
    useEffect(() => {
        const checkAuth = async () => {
            try {
                const response = await fetch(`${API_URL}/auth/me`, {
                    credentials: "include",
                });

                if (response.status === 401) {
                    setUser(null);
                    return;
                }

                if (!response.ok) {
                    throw new Error("Authentication check failed");
                }

                const data = await response.json();
                setUser(data.user || null);

            } catch (error) {
                console.error("Auth error:", error);
                setUser(null);
            } finally {
                setLoading(false);
            }
        };

        checkAuth();
    }, []);

    // Customer Logout
    const logout = async () => {
        try {
            const response = await fetch(`${API_URL}/auth/logout`, {
                method: "POST",
                credentials: "include",
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Logout failed");
            }

            setUser(null);
            return true;

        } catch (error) {
            console.error("Auth error:", error);
            setUser(null);
            return false;
        }
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                setUser,
                logout,
                loading
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

// Custom Hook
export const useAuth = () => useContext(AuthContext);
