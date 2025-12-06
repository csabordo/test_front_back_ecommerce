import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./HomePage.css";

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || "http://localhost:8082";

const getImagePath = (imagePath) => {
  if (!imagePath) return null;
  if (/^https?:\/\//i.test(imagePath)) return imagePath;
  return `${API_BASE_URL}/${imagePath}`;
};

const formatPrice = (price) => `₱${parseFloat(price).toFixed(2)}`;

function HomePage() {
  const navigate = useNavigate();
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchFeaturedProducts = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/api/products`);
        if (!response.ok) throw new Error(`HTTP error! Status: ${response.status}`);
        const data = await response.json();
        setFeaturedProducts(data.slice(0, 12));
      } catch (e) {
        setError("Failed to load featured products.");
      } finally {
        setLoading(false);
      }
    };
    fetchFeaturedProducts();
  }, []);

  const handleShopNow = () => navigate("/categories");
  const handleProductClick = (id) => navigate(`/product/${id}`);

  if (loading) return <div className="homepage">Loading featured products...</div>;
  if (error) return <div className="homepage error">{error}</div>;

  return (
    <div className="homepage">
      <div
        className="main-banner"
        style={{
          backgroundImage: 'url(/images/banner.webp)',
        }}
      >
        <div className="banner-button-container">
          <button className="shop-now-btn" onClick={handleShopNow}>
            SHOP NOW
          </button>
        </div>
      </div>

      <section className="featured-section">
        <h2>FEATURED PRODUCTS</h2>
        <div className="product-grid">
          {featuredProducts.map((product) => (
            <div
              key={product.id}
              className="product-card"
              onClick={() => handleProductClick(product.id)}
            >
              <div className="product-image-wrapper">
                <img
                  src={getImagePath(product.image)}
                  alt={product.name}
                  onError={(e) => {
                    e.target.src =
                      "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZGRkIi8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtc2l6ZT0iMTQiIGZpbGw9IiM5OTkiIHRleHQtYW5jaG9yPSJtaWRkbGUiPlByb2R1Y3QgTm8gSW1hZ2U8L3RleHQ+PC9zdmc+";
                  }}
                />
              </div>
              <div className="product-name">{product.name}</div>
              <div className="product-price">{formatPrice(product.price)}</div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export default HomePage;
