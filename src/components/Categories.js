import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./HomePage.css"; // Uses the same styling as HomePage

// Ensure this matches your Laravel API address
const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || "http://localhost:8082";

// Helper function for image path resolution (assuming /storage or similar)
const getImagePath = (imagePath) => {
  if (!imagePath) return null;
  if (/^https?:\/\//i.test(imagePath)) return imagePath;
  return `${API_BASE_URL}/${imagePath}`;
};

const formatPrice = (price) => {
  return `₱${parseFloat(price).toFixed(2)}`;
};

function Categories() {
  const navigate = useNavigate();
  const [productData, setProductData] = useState([]); 
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch all products on component mount
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        // GET request handled by ProductController@index
        const response = await fetch(`${API_BASE_URL}/api/products`);
        
        if (!response.ok) {
          throw new Error(`HTTP error! Status: ${response.status}`);
        }
        
        const data = await response.json();
        setProductData(data);
      } catch (e) {
        console.error("Failed to fetch products:", e);
        setError("Failed to load products. Check the Laravel API and CORS settings.");
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const handleProductClick = (id) => {
    navigate(`/product/${id}`);
  };

  if (loading) {
      return <div className="homepage">Loading products...</div>;
  }

  if (error) {
      return <div className="homepage" style={{ color: 'red', padding: '20px' }}>{error}</div>;
  }
  
  return (
    <div className="homepage">
      <section className="featured-section">
        <h2>ALL PRODUCTS</h2>
        <div className="product-grid">
          {productData.map((product) => (
            <div 
              key={product.id} 
              className="product-card"
              onClick={() => handleProductClick(product.id)}
              style={{ cursor: 'pointer' }}
            >
              <img 
                src={getImagePath(product.image)} 
                alt={product.name} 
                onError={(e) => {
                  e.target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZGRkIi8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtc2l6ZT0iMTgiIGZpbGw9IiM5OTkiIHRleHQtYW5jaG9yPSJtaWRkbGUiPk5vIEltYWdlPC90ZXh0Pjwvc3ZnPg==';
                }}
              />
              <div className="product-name">{product.name}</div>
              <div className="product-price">{formatPrice(product.price)}</div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export default Categories;