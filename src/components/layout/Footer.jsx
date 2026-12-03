import { Link } from "react-router-dom";
import "./Footer.css";

function Footer() {
  return (
    <footer className="footer-section">
      <div className="footer-background-overlay"></div>

      <div className="footer-content">
        <div className="footer-main">
          {/* BRAND */}
          <div className="footer-brand">
            <h2 className="footer-logo">
              THREADS<span>.</span>
            </h2>

            <p className="footer-tagline">
              BEYOND THE ORDINARY.
              <br />
              MADE FOR EVERYDAY.
            </p>

            <p className="footer-description">
              Thoughtfully designed menswear for those who appreciate the beauty
              of simplicity.
            </p>
          </div>

          {/* EXPLORE */}
          <div className="footer-column">
            <h3>EXPLORE</h3>

            <Link to="/">Home</Link>
            <Link to="/account">Account</Link>
            <Link to="/products">Products</Link>
            <Link to="/our-story">Our Story</Link>
          </div>

          {/* COLLECTIONS */}
          <div className="footer-column">
            <h3>COLLECTIONS</h3>

            <Link to="/collections/shirts">Shirts</Link>
            <Link to="/collections/trousers">Trousers</Link>
            <Link to="/collections/tshirts">T-Shirts</Link>
            <Link to="/collections/sweatshirts">Sweatshirts</Link>
          </div>

          {/* FOLLOW */}
          <div className="footer-column">
            <h3>FOLLOW</h3>

            <a
              href="https://instagram.com"
              target="_blank"
              rel="noopener noreferrer"
            >
              Instagram ↗
            </a>

            <a
              href="https://pinterest.com"
              target="_blank"
              rel="noopener noreferrer"
            >
              Pinterest ↗
            </a>

            <a
              href="https://facebook.com"
              target="_blank"
              rel="noopener noreferrer"
            >
              Facebook ↗
            </a>
          </div>

          {/* CONTACT */}
          <div className="footer-column">
            <h3>CONTACT</h3>

            <a href="mailto:official.threads.store@gmail.com">Email Us ↗</a>

            <a
              href="https://www.google.com/maps/search/?api=1&query=THREADS+menswear"
              target="_blank"
              rel="noopener noreferrer"
            >
              Visit Us ↗
            </a>
          </div>
        </div>

        {/* FOOTER BOTTOM */}
        <div className="footer-bottom">
          <span className="footer-copyright">
            © 2026 THREADS. ALL RIGHTS RESERVED.
          </span>

          <span className="footer-bottom-logo">THREADS</span>

          <span className="footer-bottom-tagline">CRAFTED WITH INTENTION.</span>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
