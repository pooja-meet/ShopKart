
import {
  createContext,
  useContext,
  useEffect,
  useState
} from "react";

import toast from "react-hot-toast";
import { AuthContext } from "./AuthContext";

export const WishlistContext = createContext();

const GUEST_WISHLIST_KEY = "shopkart-wishlist-guest";

const getSavedWishlist = (key) => {
  try {
    const saved = localStorage.getItem(key);
    const parsed = saved ? JSON.parse(saved) : [];

    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.error("Wishlist loading error:", error);
    return [];
  }
};

const mergeWishlists = (userWishlist, guestWishlist) => {
  const merged = [...userWishlist];

  guestWishlist.forEach((guestItem) => {
    const exists = merged.some(
      (item) => item._id === guestItem._id
    );

    if (!exists) {
      merged.push(guestItem);
    }
  });

  return merged;
};

export const WishlistProvider = ({ children }) => {
  const { user, loading } = useContext(AuthContext);

  const userId = user?._id || user?.id;

  const storageKey = userId
    ? `shopkart-wishlist-${userId}`
    : GUEST_WISHLIST_KEY;

  const [wishlist, setWishlist] = useState([]);
  const [activeStorageKey, setActiveStorageKey] = useState(null);

  // Load wishlist
  useEffect(() => {
    if (loading) return;

    let savedWishlist;

    if (userId) {
      const userWishlist = getSavedWishlist(storageKey);
      const guestWishlist = getSavedWishlist(GUEST_WISHLIST_KEY);

      savedWishlist = mergeWishlists(
        userWishlist,
        guestWishlist
      );

      localStorage.setItem(
        storageKey,
        JSON.stringify(savedWishlist)
      );

      localStorage.removeItem(GUEST_WISHLIST_KEY);
    } else {
      savedWishlist = getSavedWishlist(GUEST_WISHLIST_KEY);
    }

    setWishlist(savedWishlist);
    setActiveStorageKey(storageKey);

  }, [userId, loading, storageKey]);

  // Save wishlist
  useEffect(() => {
    if (
      loading ||
      activeStorageKey !== storageKey
    ) {
      return;
    }

    localStorage.setItem(
      storageKey,
      JSON.stringify(wishlist)
    );

  }, [wishlist, storageKey, activeStorageKey, loading]);

  // Add or remove product
  const toggleWishlist = (product) => {
    if (!product?._id) return;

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

  // Check product in wishlist
  const isInWishlist = (id) => {
    return wishlist.some(
      (item) => item._id === id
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
        isInWishlist,
        wishlistCount
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => useContext(WishlistContext);
