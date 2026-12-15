import {
  createContext,
  useContext,
  useEffect,
  useState
} from "react";

import toast from "react-hot-toast";
import { useAuth } from "./AuthContext";

export const CartContext = createContext();

// Guest cart storage key
const GUEST_CART_KEY = "shopkart-cart-guest";

// Safely read cart from localStorage
const getSavedCart = (key) => {
  try {
    const savedCart = localStorage.getItem(key);
    const parsedCart = savedCart ? JSON.parse(savedCart) : [];

    return Array.isArray(parsedCart) ? parsedCart : [];
  } catch (error) {
    console.error("Cart loading error:", error);
    return [];
  }
};

// Merge guest cart with logged-in user's cart
const mergeCarts = (userCart, guestCart) => {
  const mergedCart = [...userCart];

  guestCart.forEach((guestItem) => {
    const existingItem = mergedCart.find(
      (item) => item._id === guestItem._id
    );

    if (existingItem) {
      const stock = Number(existingItem.stock) || 0;

      existingItem.quantity = Math.min(
        existingItem.quantity + guestItem.quantity,
        stock
      );
    } else {
      mergedCart.push({ ...guestItem });
    }
  });

  return mergedCart.filter(
    (item) => item.quantity > 0 && Number(item.stock) > 0
  );
};

export const CartProvider = ({ children }) => {
  const { user, loading } = useAuth();

  const userId = user?._id || user?.id;

  const storageKey = userId
    ? `shopkart-cart-${userId}`
    : GUEST_CART_KEY;

  const [cart, setCart] = useState([]);
  const [cartOwnerKey, setCartOwnerKey] = useState(null);

  // Load cart when authentication state changes
  useEffect(() => {
    if (loading) return;

    let savedCart;

    if (userId) {
      const userCart = getSavedCart(storageKey);
      const guestCart = getSavedCart(GUEST_CART_KEY);

      savedCart = mergeCarts(userCart, guestCart);

      // Save merged cart to the user's storage
      localStorage.setItem(
        storageKey,
        JSON.stringify(savedCart)
      );

      // Remove guest cart after merging
      localStorage.removeItem(GUEST_CART_KEY);
    } else {
      savedCart = getSavedCart(GUEST_CART_KEY);
    }

    setCart(savedCart);
    setCartOwnerKey(storageKey);

  }, [userId, loading, storageKey]);

  // Save cart for guest or logged-in user
  useEffect(() => {
    if (
      loading ||
      cartOwnerKey !== storageKey
    ) {
      return;
    }

    localStorage.setItem(
      storageKey,
      JSON.stringify(cart)
    );

  }, [cart, storageKey, cartOwnerKey, loading]);

  // Add product to cart
  const addToCart = (product) => {
    if (!product?._id) return;

    const stock = Number(product.stock) || 0;

    if (stock <= 0) {
      toast.error("Product is out of stock!");
      return;
    }

    const existingProduct = cart.find(
      (item) => item._id === product._id
    );

    if (existingProduct) {
      if (existingProduct.quantity >= stock) {
        toast.error("Maximum available stock reached!");
        return;
      }

      setCart((prevCart) =>
        prevCart.map((item) =>
          item._id === product._id
            ? {
                ...item,
                quantity: item.quantity + 1
              }
            : item
        )
      );

      toast.success("Product quantity updated!");
    } else {
      setCart((prevCart) => [
        ...prevCart,
        {
          ...product,
          quantity: 1
        }
      ]);

      toast.success("Product added to cart!");
    }
  };

  // Increase quantity
  const increaseQuantity = (id) => {
    const product = cart.find(
      (item) => item._id === id
    );

    if (!product) return;

    if (product.quantity >= Number(product.stock || 0)) {
      toast.error("Maximum available stock reached!");
      return;
    }

    setCart((prevCart) =>
      prevCart.map((item) =>
        item._id === id
          ? {
              ...item,
              quantity: item.quantity + 1
            }
          : item
      )
    );
  };

  // Decrease quantity
  const decreaseQuantity = (id) => {
    setCart((prevCart) =>
      prevCart.map((item) =>
        item._id === id && item.quantity > 1
          ? {
              ...item,
              quantity: item.quantity - 1
            }
          : item
      )
    );
  };

  // Remove product
  const removeFromCart = (id) => {
    const product = cart.find(
      (item) => item._id === id
    );

    setCart((prevCart) =>
      prevCart.filter((item) => item._id !== id)
    );

    if (product) {
      toast.success(`${product.name} removed from cart!`);
    }
  };

  // Clear cart
  const clearCart = () => {
    setCart([]);
    toast.success("Cart cleared!");
  };

  // Total unique products
  const cartCount = cart.length;

  // Total quantity
  const totalQuantity = cart.reduce(
    (total, item) => total + Number(item.quantity || 0),
    0
  );

  // Total price
  const totalPrice = cart.reduce(
    (total, item) =>
      total + Number(item.price || 0) * Number(item.quantity || 0),
    0
  );

  return (
    <CartContext.Provider
      value={{
        cart,
        setCart,
        addToCart,
        increaseQuantity,
        decreaseQuantity,
        removeFromCart,
        clearCart,
        cartCount,
        totalQuantity,
        totalPrice
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

// Custom Hook
export const useCart = () => useContext(CartContext);