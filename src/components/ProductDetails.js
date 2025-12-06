import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import "./ProductDetails.css";
import { useCart } from "../context/CartContext";

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || "http://localhost:8082";

function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Helper: ensure we can support either full URL or /storage/... path from Laravel
  const getImageUrl = (imagePath) => {
    if (!imagePath) return null;
    // If already an absolute URL
    if (/^https?:\/\//i.test(imagePath)) return imagePath;
    // If API returned a path starting with '/', attach base
    if (imagePath.startsWith("/")) return `${API_BASE_URL}${imagePath}`;
    // Otherwise assume relative path
    return `${API_BASE_URL}/${imagePath}`;
  };

  const formatPrice = (price) => {
    return `₱${parseFloat(price).toFixed(2)}`;
  };

  useEffect(() => {
    let cancelled = false;
    const fetchProduct = async () => {
      setLoading(true);
      setError(null);
      try {
        // GET request handled by ProductController@show
        const res = await fetch(`${API_BASE_URL}/api/products/${id}`);
        
        if (res.status === 404) {
          throw new Error("Product not found.");
        }
        if (!res.ok) {
          throw new Error(`HTTP error! Status: ${res.status}`);
        }
        
        const data = await res.json();
        if (!cancelled) {
          setProduct(data);
        }
      } catch (e) {
        console.error("Failed to fetch product details:", e);
        if (!cancelled) {
          setError(e.message || "Failed to load product details.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchProduct();

    return () => {
      cancelled = true;
    };
  }, [id]);

  const handleAddToCart = () => {
    if (product) {
      // Add a single item to the client-side cart context
      addToCart({
        id: product.id,
        name: product.name,
        image: getImageUrl(product.image),
        price: parseFloat(product.price),
        quantity: 1, // Always add 1
      });
      alert(`${product.name} added to cart!`);
    }
  };

  const handleBuyNow = () => {
    if (product) {
      // Add the item to the cart first (optional, for checkout flow)
      addToCart({
        id: product.id,
        name: product.name,
        image: getImageUrl(product.image),
        price: parseFloat(product.price),
        quantity: 1,
      });

      // Navigate to checkout, sending only the bought item
      navigate("/checkout", {
        state: {
          cartItems: [{
            id: product.id,
            name: product.name,
            image: getImageUrl(product.image),
            price: parseFloat(product.price),
            quantity: 1,
          }],
        },
      });
    }
  };

  if (loading) {
    return <div className="product-details-container">Loading product details...</div>;
  }

  if (error) {
    return <div className="product-details-container" style={{ color: 'red', padding: '20px' }}>{error}</div>;
  }

  if (!product) {
    return <div className="product-details-container">Product details unavailable.</div>;
  }

  return (
    <div className="product-details-container">
      <div className="product-details-card">
        <div className="product-image-section">
          <div className="main-image">
            <img 
              src={getImageUrl(product.image)} 
              alt={product.name}
              onError={(e) => {
                // CORRECTED LINE: Removed the trailing backslash (\)
                e.target.src = "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjQwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZGRkIi8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtc2l6ZT0iMTYiIGZpbGw9IiM2NjYiIHRleHQtYW5jaG9yPSJtaWRkbGUiPk5vIEltYWdlPC90ZXh0Pjwvc3ZnPg==";
              }}
            />
          </div>
        </div>

        <div className="product-info-section">
          <div className="item-name">{product.name}</div>
          <div className="price-text">PRICE</div>
          <div className="price-amount">{formatPrice(product.price)}</div>
          <div className="product-details-text">PRODUCT DETAILS</div>
          <p className="product-description">{product.description || "No description provided."}</p>

          <div className="meta-row">
            {/* Note: Laravel Model uses 'inStock', adjusting frontend display */}
            <div>Stock: {product.inStock ? 'In Stock' : 'Out of Stock'}</div>
            <div>Price Type: {product.price_type || 'Retail'}</div>
          </div>

          <div className="buy-section">
            <button
              className="add-to-cart-btn"
              onClick={handleAddToCart}
              disabled={!product.inStock}
              aria-disabled={!product.inStock}
            >
              {product.inStock ? "ADD TO CART" : "OUT OF STOCK"}
            </button>

            <button
              className="buy-now-btn"
              onClick={handleBuyNow}
              disabled={!product.inStock}
              aria-disabled={!product.inStock}
            >
              BUY NOW
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProductDetails;