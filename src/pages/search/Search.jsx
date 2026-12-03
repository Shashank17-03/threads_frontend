import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import "./Search.css";

import ProductCard from "../../components/products/ProductCard";
import { getAllProducts } from "../../services/productService";

function Search() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [searchTerm, setSearchTerm] = useState(searchParams.get("q") || "");
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const query = searchTerm.trim();

  useEffect(() => {
    let isActive = true;

    if (!query) {
      return () => {
        isActive = false;
      };
    }

    const timeoutId = setTimeout(async () => {
      setLoading(true);
      setError("");
      setSearchParams({ q: query }, { replace: true });

      try {
        const response = await getAllProducts({
          name: query,
          page: 0,
          size: 50,
          sortOption: "FEATURED",
        });

        if (isActive) {
          setProducts(response.content || []);
        }
      } catch (error) {
        console.error("Product search failed:", error);

        if (isActive) {
          setProducts([]);
          setError("Unable to search products. Please try again.");
        }
      } finally {
        if (isActive) {
          setLoading(false);
        }
      }
    }, 400);

    return () => {
      isActive = false;
      clearTimeout(timeoutId);
    };
  }, [query, setSearchParams]);

  const handleClear = () => {
    setSearchTerm("");
    setProducts([]);
    setLoading(false);
    setError("");
    setSearchParams({}, { replace: true });
  };

  return (
    <main className="search-page">
      <section className="search-header">
        <span className="search-eyebrow">FIND YOUR STYLE</span>

        <h1>Search THREADS.</h1>

        <p>
          Discover thoughtfully designed essentials for your everyday wardrobe.
        </p>

        <div className="search-input-wrapper">
          <span className="search-icon" aria-hidden="true">
            ⌕
          </span>

          <input
            type="search"
            placeholder="Search for shirts, trousers, essentials..."
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            aria-label="Search products"
          />

          {searchTerm && (
            <button
              type="button"
              className="search-clear-button"
              onClick={handleClear}
              aria-label="Clear search"
            >
              CLEAR
            </button>
          )}
        </div>
      </section>

      <section className="search-results">
        {!query ? (
          <div className="search-initial-state">
            <span>✦</span>
            <h2>Something in mind?</h2>
            <p>Start typing to explore the THREADS collection.</p>
          </div>
        ) : loading ? (
          <div className="search-loading">
            <span className="search-spinner" />
            <p>Finding your style...</p>
          </div>
        ) : error ? (
          <div className="search-empty-state">
            <h2>Search unavailable</h2>
            <p>{error}</p>
          </div>
        ) : products.length === 0 ? (
          <div className="search-empty-state">
            <span>✦</span>
            <h2>No matches found.</h2>
            <p>
              We couldn't find anything matching "{searchTerm}". Try another
              product name.
            </p>
          </div>
        ) : (
          <>
            <div className="search-results-heading">
              <span>YOUR SEARCH RESULTS</span>
              <p>
                {products.length}{" "}
                {products.length === 1 ? "product" : "products"} found
              </p>
            </div>

            <div className="search-products-grid">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </>
        )}
      </section>
    </main>
  );
}

export default Search;
