
import {
  createContext,
  useContext,
  useEffect,
  useState
} from "react";

import toast from "react-hot-toast";
import { AuthContext } from "./AuthContext";

export const WishlistContext = createContext();

export const WishlistProvider = ({ children }) => {
  const { user, loading } = useContext(AuthContext);

  // Get logged-in user's ID
  const userId = user?._id || user?.id;

  const [wishlist, setWishlist] = useState([]);
  const [activeUserId, setActiveUserId] = useState(null);

  // Load user-specific wishlist
  useEffect(() => {
    if (loading) return;

    if (!userId) {
      setWishlist([]);
      setActiveUserId(null);
      return;
    }

    try {
      const saved = localStorage.getItem(
        `shopkart-wishlist-${userId}`
      );

      const parsedWishlist = saved
        ? JSON.parse(saved)
        : [];

      setWishlist(
        Array.isArray(parsedWishlist) ? parsedWishlist : []
      );
    } catch (error) {
      console.error("Wishlist loading error:", error);
      setWishlist([]);
    }

    setActiveUserId(userId);
  }, [userId, loading]);

  // Save wishlist for current user
  useEffect(() => {
    if (
      loading ||
      !userId ||
      activeUserId !== userId
    ) {
      return;
    }

    localStorage.setItem(
      `shopkart-wishlist-${userId}`,
      JSON.stringify(wishlist)
    );
  }, [wishlist, userId, activeUserId, loading]);

  // Add or remove product
  const toggleWishlist = (product) => {
    if (!userId) {
      toast.error("Please login to use wishlist!");
      return;
    }

    const exists = wishlist.some(
      (item) => item._id === product._id
    );

    setWishlist((prev) =>
      exists
        ? prev.filter(
            (item) => item._id !== product._id
          )
        : [...prev, product]
    );

    toast.success(
      exists
        ? "Product removed from wishlist!"
        : "Product added to wishlist!"
    );
  };

  // Wishlist count
  const wishlistCount = wishlist.length;

  return (
    <WishlistContext.Provider
      value={{
        wishlist,
        setWishlist,
        toggleWishlist,
        wishlistCount
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
};

// Custom Hook
export const useWishlist = () => useContext(WishlistContext);
