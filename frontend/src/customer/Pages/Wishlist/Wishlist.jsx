
import { Link } from "react-router-dom";
import ProductCard from "../../Components/ProductCard/ProductCard";
import { useWishlist } from "../../../Context/WishlistContext";
import "./Wishlist.css";

function Wishlist() {
  const { wishlist } = useWishlist();

  return (
    <div className="wishlist-container">
      <h2>My Wishlist ❤️</h2>

      {wishlist.length === 0 ? (
        <div className="empty-wishlist">
          <h3>Your Wishlist is Empty!</h3>
          <p>Add your favourite products here.</p>
          <Link to="/">Continue Shopping</Link>
        </div>
      ) : (
        <div className="wishlist-grid">
          {wishlist.map((product) => (
            <ProductCard
              key={product._id}
              product={product}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default Wishlist;
