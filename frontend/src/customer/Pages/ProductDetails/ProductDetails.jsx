
import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import API_URL from "../../../services/api";
import { useCart } from "../../../Context/CartContext";
import "./ProductDetails.css";

function ProductDetails() {
  const { id } = useParams();
  const { addToCart } = useCart();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    const fetchProduct = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          `${API_URL}/products/${id}`,
          { signal: controller.signal }
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(
            result.message || "Unable to load product."
          );
        }

        setProduct(result.product);
      } catch (err) {
        if (err.name !== "AbortError") {
          setError(err.message || "Something went wrong.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchProduct();

    return () => controller.abort();
  }, [id]);

  if (loading) {
    return <div className="details-message">Loading product...</div>;
  }

  if (error || !product) {
    return (
      <div className="not-found">
        <h2>{error || "Product Not Found!"}</h2>
        <Link to="/">Go Home</Link>
      </div>
    );
  }

  const discount = product.oldPrice > product.price
    ? Math.round(
        ((product.oldPrice - product.price) / product.oldPrice) * 100
      )
    : 0;

  return (
    <main className="product-details">

      <div className="details-image">
        <img
          src={product.image?.url}
          alt={product.name}
          onError={(e) => {
            e.currentTarget.src =
              "https://placehold.co/500x500?text=Image+Not+Found";
          }}
        />
      </div>

      <div className="details-info">

        <p className="details-category">
          {product.category?.name}
          {product.subcategory?.name &&
            ` / ${product.subcategory.name}`}
        </p>

        <h1>{product.name}</h1>

        <p className="details-rating">
          ⭐ {product.rating || 0} / 5
        </p>

        <div className="details-price">
          <strong>
            ₹{product.price?.toLocaleString("en-IN")}
          </strong>

          {product.oldPrice > product.price && (
            <>
              <del>
                ₹{product.oldPrice?.toLocaleString("en-IN")}
              </del>
              <span className="discount">
                {discount}% OFF
              </span>
            </>
          )}
        </div>

        <p className="tax-info">
          Inclusive of all taxes.
        </p>

        <div className="description">
          <h3>Product Description</h3>
          <p>{product.description}</p>
        </div>

        <p className="stock-info">
          {product.stock > 0
            ? `In Stock (${product.stock} available)`
            : "Out of Stock"}
        </p>

        <div className="details-buttons">
          <button
            className="add-cart-btn"
            type="button"
            disabled={product.stock <= 0}
            onClick={() => addToCart(product)}
          >
            Add to Cart 🛒
          </button>

          <Link to="/cart" className="buy-now-btn">
            Buy Now
          </Link>
        </div>

      </div>
    </main>
  );
}

export default ProductDetails;
