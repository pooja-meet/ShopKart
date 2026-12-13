
import { Link } from "react-router-dom";
import {
  FaFacebookF,
  FaInstagram,
  FaTwitter,
  FaYoutube,
  FaEnvelope,
  FaPhoneAlt,
  FaMapMarkerAlt,
} from "react-icons/fa";
import "./CustomerFooter.css";

export default function CustomerFooter() {
  return (
    <footer className="customer-footer">

      <div className="footer-container">

        {/* Brand Section */}
        <div className="footer-column footer-about">
          <h2 className="footer-logo">
            Shop<span>Kart</span>
          </h2>

          <p>
            Your one-stop destination for shopping.
            Discover quality products, great prices
            and a better shopping experience.
          </p>

          <div className="footer-social">
            <a href="https://facebook.com" target="_blank" rel="noreferrer" aria-label="Facebook">
              <FaFacebookF />
            </a>
            <a href="https://instagram.com" target="_blank" rel="noreferrer" aria-label="Instagram">
              <FaInstagram />
            </a>
            <a href="https://twitter.com" target="_blank" rel="noreferrer" aria-label="Twitter">
              <FaTwitter />
            </a>
            <a href="https://youtube.com" target="_blank" rel="noreferrer" aria-label="YouTube">
              <FaYoutube />
            </a>
          </div>
        </div>

        {/* Quick Links */}
        <div className="footer-column">
          <h3>Quick Links</h3>

          <ul>
            <li><Link to="/">Home</Link></li>
            <li><Link to="/wishlist">My Wishlist</Link></li>
            <li><Link to="/cart">Shopping Cart</Link></li>
            <li><Link to="/login">My Account</Link></li>
          </ul>
        </div>

        {/* Customer Support */}
        <div className="footer-column">
          <h3>Customer Support</h3>

          <ul>
            <li><Link to="/contact">Contact Us</Link></li>
            <li><Link to="/faq">FAQs</Link></li>
            <li><Link to="/shipping">Shipping Policy</Link></li>
            <li><Link to="/returns">Return Policy</Link></li>
          </ul>
        </div>

        {/* Contact Information */}
        <div className="footer-column footer-contact">
          <h3>Get In Touch</h3>

          <p>
            <FaEnvelope />
            <span>support@shopkart.com</span>
          </p>

          <p>
            <FaPhoneAlt />
            <span>+91 98765 43210</span>
          </p>

          <p>
            <FaMapMarkerAlt />
            <span>Delhi, India</span>
          </p>
        </div>

      </div>

      {/* Bottom Footer */}
      <div className="footer-bottom">
        <p>
          © {new Date().getFullYear()} ShopKart.
          All rights reserved.
        </p>

        <p>
          Designed with ❤️ for a better shopping experience.
        </p>
      </div>

    </footer>
  );
}
