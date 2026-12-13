
import { Link } from "react-router-dom";
import { FaRegTrashAlt } from "react-icons/fa";
import { useCart } from "../../../Context/CartContext";
import "./Cart.css";

const formatPrice = (price) =>
  `₹${Number(price).toLocaleString("en-IN")}`;

function Cart() {
  const {
    cart,
    increaseQuantity,
    decreaseQuantity,
    removeFromCart,
    totalQuantity,
    totalPrice,
  } = useCart();

  const deliveryCharge = totalPrice > 2000 ? 40 : 0;

  const finalAmount = totalPrice + deliveryCharge;


  return (
    <main className="cart-container">
      <div className="cart-heading">
        <h1>My Shopping Cart</h1>
        <p>
          {totalQuantity} {totalQuantity === 1 ? "item" : "items"} in your cart
        </p>
      </div>

      {cart.length === 0 ? (
        <section className="empty-cart">
          <div className="empty-cart-icon">🛒</div>
          <h2>Your cart is empty!</h2>
          <p>Looks like you haven't added anything to your cart yet.</p>
          <Link to="/" className="continue-shopping-btn">
            Continue Shopping
          </Link>
        </section>
      ) : (
        <div className="cart-layout">
          <section className="cart-products">
            <div className="cart-section-heading">
              <h2>Shopping Items</h2>
              <span>{cart.length} products</span>
            </div>

            {cart.map((item) => (
              <article className="cart-item" key={item._id}>
                <Link
                  to={`/product/${item._id}`}
                  className="cart-item-image"
                  aria-label={`View ${item.name}`}
                >
                  <img
                    src={item.image?.url}
                    alt={item.name}
                  />
                </Link>

                <div className="cart-item-info">
                  <div className="cart-item-details">
                    <Link
                      to={`/product/${item._id}`}
                      className="cart-product-name"
                    >
                      {item.name}
                    </Link>

                    <p className="cart-product-price">
                      {formatPrice(item.price)}
                    </p>

                    <p className="cart-item-total">
                      Subtotal: {formatPrice(item.price * item.quantity)}
                    </p>
                  </div>

                  <div className="cart-item-actions">
                    <div className="quantity-controls">
                      <button
                        type="button"
                        onClick={() => decreaseQuantity(item._id)}
                        disabled={item.quantity <= 1}
                        aria-label={`Decrease ${item.name} quantity`}
                      >
                        −
                      </button>

                      <span aria-live="polite">{item.quantity}</span>

                      <button
                        type="button"
                        onClick={() => increaseQuantity(item._id)}
                        aria-label={`Increase ${item.name} quantity`}
                      >
                        +
                      </button>
                    </div>

                    <button
                      type="button"
                      className="remove-btn"
                      onClick={() => removeFromCart(item._id)}
                      aria-label={`Remove ${item.name} from cart`}
                      title="Remove from cart"
                    >
                      <FaRegTrashAlt />
                    </button>
                  </div>
                </div>
              </article>
            ))}

            <Link to="/" className="back-shopping-link">
              ← Continue Shopping
            </Link>
          </section>

          <aside className="cart-summary">
            <h2>Price Details</h2>

            <div className="summary-row">
              <span>Products ({totalQuantity} items)</span>
              <span>{formatPrice(totalPrice)}</span>
            </div>

            <div className="summary-row">
              <span>Delivery Charges</span>
              <span className={deliveryCharge === 0 ? "free-delivery" : ""}>
                {deliveryCharge === 0
                  ? "FREE"
                  : formatPrice(deliveryCharge)}
              </span>
            </div>

            <div className="summary-divider" />

            <div className="summary-row summary-total">
              <span>Total Amount</span>
              <span>{formatPrice(finalAmount)}</span>
            </div>

            <p className="delivery-message">
              {deliveryCharge > 0
                ? "₹40 delivery charge applied."
                : "You have unlocked free delivery!"}
            </p>

            <Link to="/checkout" className="checkout-btn">
              Proceed to Checkout
            </Link>

            <p className="secure-checkout">
              🔒 Safe and secure checkout
            </p>
          </aside>
        </div>
      )}
    </main>
  );
}

export default Cart;
