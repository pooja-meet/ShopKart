
import React, { useContext, useEffect, useRef, useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";

import {
  FiSearch,
  FiHeart,
  FiShoppingCart,
  FiUser,
  FiPackage,
  FiMapPin,
  FiLogOut,
  FiMoreVertical,
  FiSun,
  FiMoon,
  FiMenu,
  FiX,
  FiHome,
} from "react-icons/fi";

import { AuthContext } from "../../../Context/AuthContext";
import { useCart } from "../../../Context/CartContext";
import { useWishlist } from "../../../Context/WishlistContext";

import toast from "react-hot-toast";
import "./navbar.css";

function Navbar() {
  const { user, logout, loading } = useContext(AuthContext);

  const { cartCount } = useCart();
  const { wishlistCount } = useWishlist();

  const navigate = useNavigate();
  const location = useLocation();

  const [menuOpen, setMenuOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);

  const [navSearch, setNavSearch] = useState(() => {
    return new URLSearchParams(window.location.search).get("search") || "";
  });

  const [theme, setTheme] = useState(
    () => localStorage.getItem("theme") || "light"
  );

  const accountRef = useRef(null);

  // Apply theme
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
  }, [theme]);

  // Sync search input with URL
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    setNavSearch(params.get("search") || "");
  }, [location.search]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        accountRef.current &&
        !accountRef.current.contains(event.target)
      ) {
        setAccountOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, []);

  // Toggle theme
  const toggleTheme = () => {
    setTheme((prev) => (prev === "light" ? "dark" : "light"));
  };

  // Close menus
  const closeMenus = () => {
    setMenuOpen(false);
    setAccountOpen(false);
  };

  // Search products
  const handleSearch = (e) => {
    e.preventDefault();

    const query = navSearch.trim();

    if (query) {
      navigate(`/?search=${encodeURIComponent(query)}`);
    } else {
      navigate("/");
    }

    closeMenus();
  };

  // Clear search
  const clearSearch = () => {
    setNavSearch("");
    navigate("/");
    closeMenus();
  };

  // Logout
  const handleLogout = async () => {
    const success = await logout();

    if (success) {
      toast.success("Logout successful!");
      closeMenus();
      navigate("/login");
    } else {
      toast.error("Logout failed. Please try again.");
    }
  };

  return (
    <header className="shop-header">
      <nav className="navbar">

        {/* Logo */}
        <Link to="/" className="nav-brand" onClick={closeMenus}>
          Shop<span>Kart</span>
        </Link>

        {/* Desktop Search */}
        <form
          className="nav-search desktop-search"
          onSubmit={handleSearch}
        >
          <FiSearch />

          <input
            type="search"
            placeholder="Search products, brands..."
            value={navSearch}
            onChange={(e) => setNavSearch(e.target.value)}
            aria-label="Search products"
          />

          {navSearch && (
            <button
              type="button"
              className="search-clear"
              onClick={clearSearch}
              aria-label="Clear search"
            >
              <FiX />
            </button>
          )}

          <button type="submit" className="search-submit">
            Search
          </button>
        </form>

        {/* Mobile Menu Toggle */}
        <button
          type="button"
          className="nav-mobile-toggle"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
        >
          {menuOpen ? <FiX /> : <FiMenu />}
        </button>

        {/* Navigation Content */}
        <div className={`nav-main-links ${menuOpen ? "menu-open" : ""}`}>

          {/* Mobile Search */}
          <form
            className="nav-search mobile-search"
            onSubmit={handleSearch}
          >
            <FiSearch />

            <input
              type="search"
              placeholder="Search products..."
              value={navSearch}
              onChange={(e) => setNavSearch(e.target.value)}
              aria-label="Search products"
            />

            {navSearch && (
              <button
                type="button"
                className="search-clear"
                onClick={clearSearch}
                aria-label="Clear search"
              >
                <FiX />
              </button>
            )}

            <button type="submit" className="search-submit">
              Search
            </button>
          </form>

          {/* Main Navigation Links */}
          <div className="nav-primary-links">

            <Link
              to="/"
              className="nav-link nav-count-link"
              onClick={closeMenus}
            >
              <span className="nav-link-icon">
                <FiHome />
              </span>
              Home
            </Link>

            <Link
              to="/wishlist"
              className="nav-link nav-count-link"
              onClick={closeMenus}
            >
              <span className="nav-link-icon">
                <FiHeart />
                <span className="nav-badge">
                  {wishlistCount}
                </span>
              </span>
              Wishlist
            </Link>

            <Link
              to="/cart"
              className="nav-link nav-count-link"
              onClick={closeMenus}
            >
              <span className="nav-link-icon">
                <FiShoppingCart />
                <span className="nav-badge">
                  {cartCount}
                </span>
              </span>
              Cart
            </Link>

          </div>

          {/* Account Actions */}
          {!loading && (
            user ? (
              <div className="nav-account-area" ref={accountRef}>

                {/* Desktop Account Button */}
                <button
                  type="button"
                  className="account-trigger"
                  onClick={() => setAccountOpen((prev) => !prev)}
                  aria-label="Account menu"
                  aria-expanded={accountOpen}
                >
                  <FiMoreVertical />
                </button>

                {/* Desktop Dropdown */}
                {accountOpen && (
                  <div className="account-dropdown">

                    <div className="account-dropdown-header">
                      <span className="account-avatar">
                        <FiUser />
                      </span>

                      <div>
                        <small>Welcome back</small>
                        <strong>{user.name}</strong>
                      </div>
                    </div>

                    <Link to="/my-orders" onClick={closeMenus}>
                      <FiPackage />
                      My Orders
                    </Link>

                    <Link to="/addresses" onClick={closeMenus}>
                      <FiMapPin />
                      My Addresses
                    </Link>

                    <button type="button" onClick={toggleTheme}>
                      {theme === "light" ? <FiMoon /> : <FiSun />}
                      {theme === "light" ? "Dark Mode" : "Light Mode"}
                    </button>

                    <button
                      type="button"
                      className="logout-item"
                      onClick={handleLogout}
                    >
                      <FiLogOut />
                      Logout
                    </button>

                  </div>
                )}

                {/* Mobile Account Menu */}
                <div className="mobile-account-menu">

                  <div className="mobile-user-info">
                    <span className="account-avatar">
                      <FiUser />
                    </span>

                    <div>
                      <small>Welcome back</small>
                      <strong>{user.name}</strong>
                    </div>
                  </div>

                  <Link to="/my-orders" onClick={closeMenus}>
                    <FiPackage />
                    My Orders
                  </Link>

                  <Link to="/addresses" onClick={closeMenus}>
                    <FiMapPin />
                    My Addresses
                  </Link>

                  <button type="button" onClick={toggleTheme}>
                    {theme === "light" ? <FiMoon /> : <FiSun />}
                    {theme === "light" ? "Dark Mode" : "Light Mode"}
                  </button>

                  <button
                    type="button"
                    className="logout-item"
                    onClick={handleLogout}
                  >
                    <FiLogOut />
                    Logout
                  </button>

                </div>
              </div>
            ) : (
              <div className="nav-guest-actions">
                <Link to="/login" onClick={closeMenus}>
                  Login
                </Link>

                <Link to="/register" onClick={closeMenus}>
                  Register
                </Link>
              </div>
            )
          )}

        </div>
      </nav>
    </header>
  );
}

export default Navbar;
