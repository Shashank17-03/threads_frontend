import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "./Navbar.css";
import { getCart } from "../../services/cartService";

function Navbar() {
  const [bagCount, setBagCount] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);

  const accountPath = localStorage.getItem("customerToken")
    ? "/profile"
    : "/account";

  // Update cart count
  useEffect(() => {
    let isMounted = true;

    const updateBagCount = async () => {
      const customerToken = localStorage.getItem("customerToken");

      if (customerToken) {
        try {
          const cart = await getCart();

          const count = cart.items.reduce(
            (total, item) => total + Number(item.quantity || 1),
            0,
          );

          if (isMounted) setBagCount(count);
        } catch (error) {
          console.error("Unable to fetch cart:", error);
          if (isMounted) setBagCount(0);
        }
      } else {
        try {
          const guestCart = JSON.parse(
            localStorage.getItem("guestCart") || "[]",
          );

          const count = guestCart.reduce(
            (total, item) => total + Number(item.quantity || 1),
            0,
          );

          if (isMounted) setBagCount(count);
        } catch {
          if (isMounted) setBagCount(0);
        }
      }
    };

    updateBagCount();

    window.addEventListener("cartUpdated", updateBagCount);
    window.addEventListener("storage", updateBagCount);

    return () => {
      isMounted = false;
      window.removeEventListener("cartUpdated", updateBagCount);
      window.removeEventListener("storage", updateBagCount);
    };
  }, []);

  // Close mobile menu when a link is selected
  const closeMenu = () => setMenuOpen(false);

  return (
    <nav className={`navbar ${menuOpen ? "menu-open" : ""}`}>
      <div className="navbar-left">
        <Link to="/products">Shop</Link>
        <Link to="/our-story">Our Story</Link>
        <Link to="/#collections">Collections</Link>
        <Link to="/#best-sellers">Bestsellers</Link>
      </div>

      <Link to="/" className="navbar-logo">
        THREADS
      </Link>

      <div className="navbar-right">
        <Link to="/find-your-fit">Find Your Fit</Link>
        <Link to="/search">Search</Link>
        <Link to={accountPath}>Account</Link>
        <Link to="/cart">Bag ({bagCount})</Link>
      </div>

      {/* Mobile menu button */}
      <button
        className={`mobile-menu-toggle ${menuOpen ? "active" : ""}`}
        type="button"
        aria-label={menuOpen ? "Close menu" : "Open menu"}
        aria-expanded={menuOpen}
        onClick={() => setMenuOpen((previous) => !previous)}
      >
        <span></span>
        <span></span>
        <span></span>
      </button>

      {/* Mobile navigation */}
      <div className={`mobile-menu ${menuOpen ? "show" : ""}`}>
        <div className="mobile-menu-heading">
          <span>EXPLORE THREADS</span>
          <span className="mobile-menu-line"></span>
        </div>

        <div className="mobile-menu-links">
          <Link to="/products" onClick={closeMenu}>
            Shop <span>01</span>
          </Link>
          <Link to="/our-story" onClick={closeMenu}>
            Our Story <span>02</span>
          </Link>
          <Link to="/#collections" onClick={closeMenu}>
            Collections <span>03</span>
          </Link>
          <Link to="/#best-sellers" onClick={closeMenu}>
            Bestsellers <span>04</span>
          </Link>
          <Link to="/find-your-fit" onClick={closeMenu}>
            Find Your Fit <span>05</span>
          </Link>
          <Link to="/search" onClick={closeMenu}>
            Search <span>06</span>
          </Link>
          <Link to={accountPath} onClick={closeMenu}>
            Account <span>07</span>
          </Link>
          <Link to="/cart" onClick={closeMenu}>
            Bag ({bagCount}) <span>08</span>
          </Link>
        </div>

        <div className="mobile-menu-footer">
          <span>TIMELESS STYLE. CONSIDERED DETAILS.</span>
          <span>THREADS © 2026</span>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
