
import { Link } from "react-router-dom";
import { useCart } from "../../../Context/CartContext";
import { useWishlist } from "../../../Context/WishlistContext";
import "./Productcard.css";

function ProductCard({ product }) {
  const { addToCart } = useCart();
  const { wishlist, toggleWishlist } = useWishlist();

  const isWishlisted = wishlist.some(
    (item) => item._id === product._id
  );

  return (
    <div className="product-card">

      <button
        type="button"
        className={`wishlist-btn ${isWishlisted ? "active" : ""}`}
        onClick={() => toggleWishlist(product)}
        aria-label={
          isWishlisted
            ? "Remove from wishlist"
            : "Add to wishlist"
        }
      >
        {isWishlisted ? "❤️" : "🤍"}
      </button>

      <Link
        to={`/product/${product._id}`}
        className="product-image-link"
      >
        <img
          src={product.image?.url}
          alt={product.name}
          onError={(e) => {
            e.currentTarget.src =
              "https://placehold.co/300x300?text=Image+Not+Found";
          }}
        />
      </Link>

      <div className="product-info">

        <Link
          to={`/product/${product._id}`}
          className="product-title-link"
        >
          <h3>{product.name}</h3>
        </Link>

        <p className="category">
          {product.category?.name || "Uncategorized"}
        </p>

        <p className="subcategory">
          {product.subcategory?.name || ""}
        </p>
        <p>⭐ {product.rating}</p>

        <div className="price">
          <strong>₹{product.price}</strong>
          <del>₹{product.oldPrice}</del>
        </div>

        <button
          type="button"
          onClick={() => addToCart(product)}
        >
          Add to Cart
        </button>

      </div>
    </div>
  );
}

export default ProductCard;
