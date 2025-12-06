import React, { useEffect, useState } from "react";
import { FaTrashAlt } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { useCart } from "../context/CartContext";
import "./Cart.css";

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || "http://localhost:8082";

const Cart = () => {
  const { cart, removeFromCart, updateQuantity } = useCart();
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  // NEW STATE: Manage selected items for checkout/total
  const [selectedItems, setSelectedItems] = useState({});

  useEffect(() => {
    // Initialize selectedItems state when cart changes
    const initialSelected = {};
    cart.forEach(item => {
      // By default, select all items when cart loads
      initialSelected[item.id] = true;
    });
    setSelectedItems(initialSelected);
  }, [cart]);

  const handleCheckboxChange = (id) => {
    setSelectedItems(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  const handleSelectAll = () => {
    const allSelected = Object.keys(selectedItems).length === cart.length && cart.every(item => selectedItems[item.id]);

    const newSelection = {};
    cart.forEach(item => {
      newSelection[item.id] = !allSelected;
    });
    setSelectedItems(newSelection);
  };

  const getImagePath = (image) => {
    if (!image) return "";
    if (/^https?:\/\//i.test(image)) return image;
    const cleaned = image.replace(/^\/+/, "");
    return cleaned.startsWith("storage/") ? `${API_BASE_URL}/${cleaned}` : `${API_BASE_URL}/storage/${cleaned}`;
  };

  const selectedCartItems = cart.filter(item => selectedItems[item.id]);

  // Calculate total price based *only* on selected items
  const totalPrice = selectedCartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const totalQuantity = selectedCartItems.reduce((sum, item) => sum + item.quantity, 0);

  const handleCheckout = () => {
    if (selectedCartItems.length === 0) {
      alert("Please select at least one item to checkout.");
      return;
    }

    // Only pass selected items to the Checkout page
    navigate("/checkout", { state: { cartItems: selectedCartItems } });
  };

  const isSelectAllChecked = cart.length > 0 && cart.every(item => selectedItems[item.id]);

  return (
    <div className="cart-container">
      <h2>Shopping Cart</h2>
      {cart.length === 0 ? (
        <p>No items in your cart.</p>
      ) : (
        <>
          {/* NEW WRAPPER CLASS for scrolling */}
          <div className="cart-list-wrapper">
            <div className="cart-list">
              {cart.map(item => (
                <div key={item.id} className="cart-item">
                  {/* NEW CHECKBOX CLASS */}
                  <input
                    type="checkbox"
                    className="cart-checkbox"
                    checked={!!selectedItems[item.id]}
                    onChange={() => handleCheckboxChange(item.id)}
                  />
                  {/* NEW IMAGE CLASS */}
                  <img src={getImagePath(item.image)} alt={item.name} className="cart-image" />
                  <div className="cart-details">
                    {/* NEW NAME/PRICE CLASSES */}
                    <p className="cart-name">{item.name}</p>
                    <p className="cart-price">₱{item.price}</p>
                    <div className="cart-actions">
                      {/* NEW BUTTON/INPUT CLASSES */}
                      <button className="qty-btn" onClick={() => updateQuantity(item.id, item.quantity - 1)}>-</button>
                      <input type="text" value={item.quantity} readOnly className="qty-input" />
                      <button className="qty-btn" onClick={() => updateQuantity(item.id, item.quantity + 1)}>+</button>
                    </div>
                  </div>
                  {/* NEW TRASH ICON CLASS */}
                  <FaTrashAlt className="trash-icon" onClick={() => removeFromCart(item.id)} />
                </div>
              ))}
            </div>
          </div>
          {/* NEW FOOTER STRUCTURE */}
          <div className="cart-footer">
            <div className="footer-left">
              <label className="select-all">
                <input
                  type="checkbox"
                  checked={isSelectAllChecked}
                  onChange={handleSelectAll}
                />
                Select All ({selectedCartItems.length}/{cart.length})
              </label>
            </div>
            <div className="footer-right">
              <div className="cart-total">
                Total: <span className="cart-total-price">₱{totalPrice.toFixed(2)}</span>
              </div>
              <button 
                className="checkout-btn" 
                onClick={handleCheckout} 
                disabled={selectedCartItems.length === 0}
              >
                CHECKOUT ({totalQuantity})
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default Cart;