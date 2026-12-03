import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import "./BestSellers.css";
import { getAllProducts } from "../../services/productService";

// Featured collection category order.
const FEATURED_CATEGORIES = ["Shirts", "Trousers", "T-Shirts", "Sweatshirts"];

// Normalize category names.
const normalizeCategory = (category) => {
  const value = String(category || "")
    .trim()
    .toLowerCase();

  if (value === "shirt" || value === "shirts") return "Shirts";

  if (value === "trouser" || value === "trousers") return "Trousers";

  if (
    value === "t-shirt" ||
    value === "t-shirts" ||
    value === "t shirt" ||
    value === "t shirts"
  ) {
    return "T-Shirts";
  }

  if (value === "sweatshirt" || value === "sweatshirts") {
    return "Sweatshirts";
  }

  return "";
};

// Select the two newest products from each category.
const getFeaturedProducts = (allProducts) => {
  const featuredProducts = [];

  FEATURED_CATEGORIES.forEach((category) => {
    const categoryProducts = allProducts
      .filter((product) => normalizeCategory(product.category) === category)
      .sort((a, b) => Number(b.id) - Number(a.id))
      .slice(0, 2);

    featuredProducts.push(...categoryProducts);
  });

  return featuredProducts;
};

function BestSellers() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const sliderRef = useRef(null);

  const dragRef = useRef({
    startX: 0,
    startScroll: 0,
    isDragging: false,
    didDrag: false,
  });

  // FETCH AND ORGANIZE FEATURED PRODUCTS.
  useEffect(() => {
    const fetchFeaturedProducts = async () => {
      try {
        const response = await getAllProducts({
          page: 0,
          size: 100,
        });

        const allProducts = response.content || [];

        const featuredProducts = getFeaturedProducts(allProducts);

        setProducts(featuredProducts);
      } catch (error) {
        console.error("Failed to fetch featured products:", error);
        setError("Unable to load featured products.");
      } finally {
        setLoading(false);
      }
    };

    fetchFeaturedProducts();
  }, []);

  // SLIDER ARROW NAVIGATION.
  const scrollProducts = (direction) => {
    if (!sliderRef.current) return;

    const slider = sliderRef.current;

    slider.scrollBy({
      left: direction === "next" ? slider.clientWidth : -slider.clientWidth,
      behavior: "smooth",
    });
  };

  // START DRAGGING.
  const handlePointerDown = (event) => {
    if (event.button !== 0) return;

    const slider = sliderRef.current;
    if (!slider) return;

    dragRef.current.startX = event.clientX;
    dragRef.current.startScroll = slider.scrollLeft;
    dragRef.current.isDragging = true;
    dragRef.current.didDrag = false;

    slider.classList.add("is-dragging");
  };

  // MOVE PRODUCTS WHILE DRAGGING.
  const handlePointerMove = (event) => {
    const slider = sliderRef.current;
    const drag = dragRef.current;

    if (!slider || !drag.isDragging) return;

    const distance = event.clientX - drag.startX;

    if (Math.abs(distance) > 5) {
      drag.didDrag = true;
    }

    if (drag.didDrag) {
      slider.scrollLeft = drag.startScroll - distance;
    }
  };

  // STOP DRAGGING.
  const handlePointerUp = () => {
    const slider = sliderRef.current;

    if (!slider) return;

    dragRef.current.isDragging = false;
    slider.classList.remove("is-dragging");
  };

  // PREVENT ACCIDENTAL NAVIGATION AFTER DRAGGING.
  const handleClickCapture = (event) => {
    if (dragRef.current.didDrag) {
      event.preventDefault();
      event.stopPropagation();
      dragRef.current.didDrag = false;
    }
  };

  // PRICE FORMATTING.
  const formatPrice = (price) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(Number(price));

  return (
    <section className="best-sellers-section" id="best-sellers">
      {/* SECTION HEADER */}
      <div className="best-sellers-header">
        <div className="best-sellers-title-group">
          <span className="best-sellers-eyebrow">THE THREADS SELECTION</span>

          <h2 className="best-sellers-heading">
            Featured Collection<span>.</span>
          </h2>
        </div>

        <Link to="/products" className="best-sellers-explore">
          EXPLORE ALL PRODUCTS
          <span>↗</span>
        </Link>
      </div>

      {loading ? (
        <p className="best-sellers-message">Loading collection...</p>
      ) : error ? (
        <p className="best-sellers-message">{error}</p>
      ) : products.length === 0 ? (
        <p className="best-sellers-message">New pieces are coming soon.</p>
      ) : (
        <>
          {/* PRODUCT CAROUSEL */}
          <div
            className="best-sellers-slider"
            ref={sliderRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onClickCapture={handleClickCapture}
            onLostPointerCapture={handlePointerUp}
          >
            {products.map((product, index) => (
              <article
                className="best-seller-card"
                key={product.id}
                style={{ "--card-index": index }}
              >
                <Link
                  to={`/products/${product.id}`}
                  className="best-seller-product-link"
                  aria-label={`View ${product.name}`}
                  draggable={false}
                >
                  <div className="best-seller-image-wrapper">
                    {product.imageUrl ? (
                      <img
                        src={product.imageUrl}
                        alt={product.name}
                        className="best-seller-image"
                        loading="lazy"
                        draggable={false}
                      />
                    ) : (
                      <div className="best-seller-image-placeholder">
                        <span>THREADS</span>
                      </div>
                    )}

                    <span className="best-seller-label">FEATURED</span>

                    <div className="best-seller-image-overlay" />
                  </div>

                  <div className="best-seller-info">
                    <span className="best-seller-category">
                      {product.category}
                    </span>

                    <div className="best-seller-details">
                      <h3>{product.name}</h3>

                      <span className="best-seller-price">
                        {formatPrice(product.price)}
                      </span>
                    </div>
                  </div>
                </Link>
              </article>
            ))}
          </div>

          {/* CAROUSEL BUTTONS */}
          {products.length > 2 && (
            <div className="best-sellers-controls">
              <button
                type="button"
                className="best-sellers-arrow"
                onClick={() => scrollProducts("prev")}
                aria-label="Previous products"
              >
                ←
              </button>

              <button
                type="button"
                className="best-sellers-arrow"
                onClick={() => scrollProducts("next")}
                aria-label="Next products"
              >
                →
              </button>
            </div>
          )}
        </>
      )}

      {/* SECTION FOOTER */}
      {!loading && !error && products.length > 0 && (
        <div className="best-sellers-footer">
          <span>01 — {String(products.length).padStart(2, "0")}</span>

          <span>CURATED FOR THE MODERN MAN</span>
        </div>
      )}
    </section>
  );
}

export default BestSellers;
