import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import "./Products.css";

import ProductCard from "../../components/products/ProductCard";
import { getAllProducts } from "../../services/productService";

// ==========================================
// PRODUCT CATEGORIES AND SORTING
// ==========================================

const CATEGORIES = ["ALL", "Shirts", "Trousers", "T-Shirts", "Sweatshirts"];

const SORT_OPTIONS = [
  { label: "Featured", value: "FEATURED" },
  { label: "Newest Arrivals", value: "NEWEST" },
  { label: "Price: Low to High", value: "PRICE_LOW" },
  { label: "Price: High to Low", value: "PRICE_HIGH" },
];

// Map collection URL slugs to backend category names.
const getCategoryFromSlug = (slug) => {
  const categoryMap = {
    shirts: "Shirts",
    trousers: "Trousers",
    tshirts: "T-Shirts",
    sweatshirts: "Sweatshirts",
  };

  return categoryMap[slug?.toLowerCase()] || "ALL";
};

// Map category names to collection URL slugs.
const getSlugFromCategory = (category) => {
  const slugMap = {
    Shirts: "shirts",
    Trousers: "trousers",
    "T-Shirts": "tshirts",
    Sweatshirts: "sweatshirts",
  };

  return slugMap[category];
};

// ==========================================
// PRODUCTS PAGE
// ==========================================

function Products() {
  const navigate = useNavigate();
  const { category: categorySlug } = useParams();

  // Product state
  const [products, setProducts] = useState([]);

  // Category is derived directly from the URL.
  const selectedCategory = getCategoryFromSlug(categorySlug);

  // Sorting state
  const [sortOption, setSortOption] = useState("FEATURED");
  const [isSortOpen, setIsSortOpen] = useState(false);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);

  // Loading and error state
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  const sortDropdownRef = useRef(null);

  // ==========================================
  // FETCH PRODUCTS
  // ==========================================

  useEffect(() => {
    let isMounted = true;

    const fetchProducts = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await getAllProducts({
          category: selectedCategory === "ALL" ? undefined : selectedCategory,
          page: currentPage,
          size: 12,
          sortOption,
        });

        if (isMounted) {
          setProducts(response.content || []);
          setTotalPages(response.totalPages || 0);
          setTotalElements(response.totalElements || 0);
        }
      } catch (error) {
        console.error("Failed to fetch products:", error);

        if (isMounted) {
          setProducts([]);
          setTotalPages(0);
          setTotalElements(0);
          setError("Unable to load products. Please try again later.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchProducts();

    return () => {
      isMounted = false;
    };
  }, [selectedCategory, currentPage, sortOption, retryCount]);

  // ==========================================
  // SORT DROPDOWN
  // ==========================================

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        sortDropdownRef.current &&
        !sortDropdownRef.current.contains(event.target)
      ) {
        setIsSortOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setIsSortOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  // ==========================================
  // CATEGORY AND SORTING HANDLERS
  // ==========================================

  const handleCategoryChange = (category) => {
    setCurrentPage(0);

    if (category === "ALL") {
      navigate("/products");
      return;
    }

    const slug = getSlugFromCategory(category);

    if (slug) {
      navigate(`/collections/${slug}`);
    }
  };

  const handleSortChange = (value) => {
    setSortOption(value);
    setCurrentPage(0);
    setIsSortOpen(false);
  };

  const handleRetry = () => {
    setRetryCount((previous) => previous + 1);
  };

  const selectedSortLabel =
    SORT_OPTIONS.find((option) => option.value === sortOption)?.label ||
    "Featured";

  // ==========================================
  // PAGE UI
  // ==========================================

  return (
    <main className="products-page">
      {/* Page Heading */}
      <section className="products-header">
        <span className="products-eyebrow">THE THREADS COLLECTION</span>
        <h1>Explore Our Collection</h1>
        <p>
          Discover timeless essentials designed for everyday sophistication.
        </p>
      </section>

      {/* Category and Sorting Toolbar */}
      <section className="products-toolbar">
        <div className="products-categories">
          {CATEGORIES.map((category) => (
            <button
              key={category}
              type="button"
              className={`category-button ${
                selectedCategory === category ? "active" : ""
              }`}
              onClick={() => handleCategoryChange(category)}
            >
              {category}
            </button>
          ))}
        </div>

        <div className="products-toolbar-right">
          <span className="products-count">
            {loading ? "Loading..." : `${totalElements} Products`}
          </span>

          <div className="products-sort" ref={sortDropdownRef}>
            <button
              type="button"
              className={`sort-trigger ${isSortOpen ? "active" : ""}`}
              onClick={() => setIsSortOpen((previous) => !previous)}
              aria-expanded={isSortOpen}
              aria-haspopup="listbox"
            >
              <span>Sort By:</span>
              <strong>{selectedSortLabel}</strong>
              <span className="sort-chevron">{isSortOpen ? "−" : "+"}</span>
            </button>

            {isSortOpen && (
              <div className="sort-dropdown" role="listbox">
                {SORT_OPTIONS.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    role="option"
                    aria-selected={sortOption === option.value}
                    className={sortOption === option.value ? "selected" : ""}
                    onClick={() => handleSortChange(option.value)}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Products */}
      <section className="products-content">
        {loading ? (
          <div className="products-loading">
            <span className="loading-spinner"></span>
            <p>Curating your collection...</p>
          </div>
        ) : error ? (
          <div className="products-error">
            <h2>Something Went Wrong</h2>
            <p>{error}</p>

            <button type="button" onClick={handleRetry}>
              TRY AGAIN
            </button>
          </div>
        ) : products.length === 0 ? (
          <div className="products-empty-state">
            <span className="empty-state-icon">✦</span>
            <span className="empty-state-eyebrow">THE THREADS COLLECTION</span>
            <h2>A New Collection Awaits</h2>
            <p>
              We're preparing something special for this collection. Check back
              soon for new arrivals.
            </p>

            {selectedCategory !== "ALL" && (
              <button type="button" onClick={() => handleCategoryChange("ALL")}>
                EXPLORE ALL PRODUCTS
                <span>→</span>
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="products-grid">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="products-pagination">
                <button
                  type="button"
                  className="pagination-button"
                  disabled={currentPage === 0}
                  onClick={() =>
                    setCurrentPage((page) => Math.max(0, page - 1))
                  }
                >
                  ← Previous
                </button>

                <span className="pagination-info">
                  Page {currentPage + 1} of {totalPages}
                </span>

                <button
                  type="button"
                  className="pagination-button"
                  disabled={currentPage >= totalPages - 1}
                  onClick={() =>
                    setCurrentPage((page) => Math.min(totalPages - 1, page + 1))
                  }
                >
                  Next →
                </button>
              </div>
            )}
          </>
        )}
      </section>
    </main>
  );
}

export default Products;
