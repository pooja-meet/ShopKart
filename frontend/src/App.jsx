import { RouterProvider } from "react-router-dom";

import AppRoutes from "./routes/AppRoutes";

import { AdminAuthProvider } from "./Context/AdminAuthContext";
import { AuthProvider } from "./Context/AuthContext";
import { CartProvider } from "./Context/CartContext";
import { WishlistProvider } from "./Context/WishlistContext";

import { Toaster } from "react-hot-toast";
import "./App.css";

function App() {
  const router = AppRoutes();

  return (
    <AuthProvider>
      <AdminAuthProvider>
        <CartProvider>
          <WishlistProvider>
            <Toaster position="top-right" />
            <RouterProvider router={router} />
          </WishlistProvider>
        </CartProvider>
      </AdminAuthProvider>
    </AuthProvider>
  );
}

export default App;
