import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getCart } from "../../services/cartService";
import "./InnerNavbar.css";

function InnerNavbar() {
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

          const count = (cart.items || []).reduce(
            (total, item) => total + Number(item.quantity || 0),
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

          const count = Array.isArray(guestCart)
            ? guestCart.reduce(
                (total, item) => total + Number(item.quantity || 0),
                0,
              )
            : 0;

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

  const closeMenu = () => setMenuOpen(false);

  return (
    <nav className={`inner-navbar ${menuOpen ? "menu-open" : ""}`}>
      <div className="inner-navbar-left">
        <Link to="/" className="inner-navbar-icon-link">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="m3 10 9-7 9 7" />
            <path d="M5 9v12h14V9" />
            <path d="M9 21v-7h6v7" />
          </svg>
          <span>HOME</span>
        </Link>

        <Link to="/our-story" className="inner-navbar-icon-link">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 1 4 17.5Z" />
            <path d="M4 17.5A2.5 2.5 0 0 1 6.5 15H20" />
            <path d="M8 7h8M8 10h6" />
          </svg>
          <span>OUR STORY</span>
        </Link>

        <Link to="/products" className="inner-navbar-icon-link">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M5 8h14l1 13H4L5 8Z" />
            <path d="M9 8a3 3 0 0 1 6 0" />
          </svg>
          <span>SHOP</span>
        </Link>
      </div>

      <Link to="/" className="inner-navbar-logo">
        THREADS
      </Link>

      <div className="inner-navbar-right">
        <Link to="/search" className="inner-navbar-icon-link">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="10.8" cy="10.8" r="6.8" />
            <path d="m16 16 4.5 4.5" />
          </svg>
          <span>SEARCH</span>
        </Link>

        <Link to={accountPath} className="inner-navbar-icon-link">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="12" cy="8" r="3.5" />
            <path d="M5 21v-2a7 7 0 0 1 14 0v2" />
          </svg>
          <span>ACCOUNT</span>
        </Link>

        <Link to="/cart" className="inner-navbar-icon-link">
          <span className="inner-navbar-bag-icon">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M5 8h14l1 13H4L5 8Z" />
              <path d="M9 8a3 3 0 0 1 6 0" />
            </svg>

            {bagCount > 0 && (
              <span className="inner-navbar-bag-count">
                {bagCount > 99 ? "99+" : bagCount}
              </span>
            )}
          </span>
          <span>BAG</span>
        </Link>
      </div>

      {/* Mobile menu button */}
      <button
        className={`inner-mobile-menu-toggle ${menuOpen ? "active" : ""}`}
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
      <div className={`inner-mobile-menu ${menuOpen ? "show" : ""}`}>
        <div className="inner-mobile-menu-heading">
          <span>EXPLORE THREADS</span>
          <span className="inner-mobile-menu-line"></span>
        </div>

        <div className="inner-mobile-menu-links">
          <Link to="/" onClick={closeMenu}>
            Home <span>01</span>
          </Link>
          <Link to="/our-story" onClick={closeMenu}>
            Our Story <span>02</span>
          </Link>
          <Link to="/products" onClick={closeMenu}>
            Shop <span>03</span>
          </Link>
          <Link to="/search" onClick={closeMenu}>
            Search <span>04</span>
          </Link>
          <Link to={accountPath} onClick={closeMenu}>
            Account <span>05</span>
          </Link>
          <Link to="/cart" onClick={closeMenu}>
            Bag ({bagCount}) <span>06</span>
          </Link>
        </div>

        <div className="inner-mobile-menu-footer">
          <span>TIMELESS STYLE. CONSIDERED DETAILS.</span>
          <span>THREADS © 2026</span>
        </div>
      </div>
    </nav>
  );
}

export default InnerNavbar;
