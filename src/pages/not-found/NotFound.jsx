import { Link } from "react-router-dom";

import Footer from "../../components/layout/Footer";
import "./NotFound.css";

function NotFound() {
  return (
    <>
      <main className="not-found-page">
        <div className="not-found-content">
          <span className="not-found-eyebrow">THREADS — PAGE NOT FOUND</span>

          <h1 className="not-found-number">404</h1>

          <span className="not-found-divider"></span>

          <h2 className="not-found-title">
            Looks like you've lost your thread.
          </h2>

          <p className="not-found-description">
            The page you're looking for doesn't exist or may have been moved.
            Let's get you back to something worth discovering.
          </p>

          <div className="not-found-actions">
            <Link to="/" className="not-found-home-button">
              BACK TO HOME
              <span>→</span>
            </Link>

            <Link to="/products" className="not-found-shop-link">
              EXPLORE COLLECTION
            </Link>
          </div>
        </div>

        <div className="not-found-bottom-text">
          CRAFTED WITH INTENTION. WORN WITH PURPOSE.
        </div>
      </main>

      <Footer />
    </>
  );
}

export default NotFound;
