import {
  createContext,
  useContext,
  useEffect,
  useState
} from "react";

import toast from "react-hot-toast";
import { useAuth } from "./AuthContext";
export const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const { user, loading } = useAuth();

  // Get logged-in user's ID
  const userId = user?._id || user?.id;

  const [cart, setCart] = useState([]);
  const [activeUserId, setActiveUserId] = useState(null);

  // Load user-specific cart
  useEffect(() => {
    if (loading) return;

    if (!userId) {
      setCart([]);
      setActiveUserId(null);
      return;
    }

    try {
      const savedCart = localStorage.getItem(`shopkart-cart-${userId}`);

      const parsedCart = savedCart
        ? JSON.parse(savedCart)
        : [];

      setCart(Array.isArray(parsedCart) ? parsedCart : []);
    } catch (error) {
      console.error("Cart loading error:", error);
      setCart([]);
    }

    setActiveUserId(userId);
  }, [userId, loading]);

  // Save cart for current user
  useEffect(() => {
    if (
      loading ||
      !userId ||
      activeUserId !== userId
    ) {
      return;
    }

    localStorage.setItem(
      `shopkart-cart-${userId}`,
      JSON.stringify(cart)
    );
  }, [cart, userId, activeUserId, loading]);

  // Add product to cart
  const addToCart = (product) => {
    if (!userId) {
      toast.error("Please login to add products to cart!");
      return;
    }

    const existingProduct = cart.find(
      (item) => item._id === product._id
    );

    const currentQuantity = existingProduct?.quantity || 0;
    const stock = Number(product.stock) || 0;

    if (stock <= currentQuantity) {
      toast.error(
        stock <= 0
          ? "Product is out of stock!"
          : "Maximum available stock reached!"
      );
      return;
    }

    if (existingProduct) {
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

    if (product.quantity >= Number(product.stock)) {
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
    (total, item) => total + item.quantity,
    0
  );

  // Total price
  const totalPrice = cart.reduce(
    (total, item) =>
      total + item.price * item.quantity,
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