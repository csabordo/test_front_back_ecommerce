import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import "./Checkout.css";
import { useCart } from "../context/CartContext";

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || "http://localhost:8082";

function Checkout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { removeFromCart } = useCart(); // to clear cart on success

  const cartItems = location.state?.cartItems || [];

  // --- 1. CUSTOMER DETAILS - INITIAL STATE (Empty to be filled by API) ---
  const [customerDetails, setCustomerDetails] = useState({
    customer_name: "", // Initial empty state
    customer_email: "", // Initial empty state
    customer_phone: "", // Initial empty state
    customer_address: "", // Initial empty state
  });

  const [paymentMethod, setPaymentMethod] = useState("cod");

  // --- HANDLER TO UPDATE CUSTOMER DETAILS ---
  const handleDetailChange = (e) => {
    const { name, value } = e.target;
    setCustomerDetails((prevDetails) => ({
      ...prevDetails,
      [name]: value,
    }));
  };
  // ------------------------------------------

  // --- 2. FETCH USER PROFILE DATA ON LOAD ---
  useEffect(() => {
    const fetchUserProfile = async () => {
      const token = localStorage.getItem("token");
      if (!token) {
        // If no token, user is not logged in, we leave the form empty
        return;
      }

      try {
        const response = await fetch(`${API_BASE_URL}/api/profile`, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          // If profile fetch fails (e.g., token expired), log out the user
          console.error("Failed to fetch profile. Token may be invalid.");
          // You might want to navigate to login page here: navigate('/login');
          return;
        }

        const userData = await response.json();
        
        // Use the fetched data to autofill the form
        setCustomerDetails({
          // The API response fields must match the state keys
          customer_name: userData.name || '',
          customer_email: userData.email || '',
          customer_phone: userData.phone || '',
          customer_address: userData.address || '',
        });

      } catch (e) {
        console.error("Error fetching user profile:", e);
      }
    };

    fetchUserProfile();
  }, [navigate]); // Dependency array ensures this runs only once after initial render
  // ------------------------------------------


  const totalQuantity = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const merchandiseSubtotal = cartItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  let shippingSubtotal = totalQuantity * 36;
  if (merchandiseSubtotal > 1000) shippingSubtotal += 70;

  const totalPayment = merchandiseSubtotal + shippingSubtotal;

  const handlePlaceOrder = async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      alert("You must be logged in to place an order.");
      return;
    }
    
    // Simple validation (can be more robust)
    if (!customerDetails.customer_name || !customerDetails.customer_address) {
        alert("Please fill in your Name and Delivery Address.");
        return;
    }

    // Only send the necessary customer details
    const orderData = {
      customer_name: customerDetails.customer_name,
      customer_email: customerDetails.customer_email,
      customer_phone: customerDetails.customer_phone,
      customer_address: customerDetails.customer_address,
      // The backend calculates 'total_amount' based on the stored cart.
    };

    try {
      const response = await fetch(`${API_BASE_URL}/api/orders`, { 
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(orderData),
      });

      if (!response.ok) {
        let errorMessage = "Order failed";
        try {
            const err = await response.json();
            errorMessage = err.message || errorMessage;
        } catch (jsonError) {
            errorMessage = response.statusText || errorMessage;
        }
        throw new Error(errorMessage);
      }

      const result = await response.json();
      alert("Success! Order ID: " + result.order_id);
      
      // Navigate and force a reload to trigger CartContext to fetch the now-empty cart.
      navigate("/");
      window.location.reload(); 

    } catch (e) {
      alert("Failed to place order: " + e.message);
      console.error("Error placing order:", e);
    }
  };

  return (
    <div className="checkout-container">
      <h2>CHECKOUT</h2>
      <div className="checkout-card">
        
        {/* Delivery Address - NOW USES EDITABLE INPUTS */}
        <h3>Delivery Details 🚚</h3>
        <div className="address-section">
          
          <label>
            Name:
            <input 
                type="text" 
                name="customer_name" 
                value={customerDetails.customer_name}
                onChange={handleDetailChange}
                required
                // Add placeholder while data is loading/not logged in
                placeholder="Full Name"
            />
          </label>
          <label>
            Phone:
            <input 
                type="tel" 
                name="customer_phone" 
                value={customerDetails.customer_phone}
                onChange={handleDetailChange}
                required
                placeholder="09..."
            />
          </label>
          <label>
            Email:
            <input 
                type="email" 
                name="customer_email" 
                value={customerDetails.customer_email}
                onChange={handleDetailChange}
                required
                placeholder="name@example.com"
            />
          </label>
          <label>
            Address:
            <textarea 
                name="customer_address" 
                value={customerDetails.customer_address}
                onChange={handleDetailChange}
                required
                placeholder="123 Street, City, Country"
            />
          </label>
        </div>
        
        <hr/>
        
        <h3>Products Ordered 📦</h3>
        <div className="order-table-container">
          <table className="order-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Unit Price</th>
                <th>Quantity</th>
                <th>Subtotal</th>
              </tr>
            </thead>
            <tbody>
              {cartItems.map((item) => (
                <tr key={item.id}>
                  <td style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                    <img src={item.image} alt={item.name} width="50" />
                    {item.name}
                  </td>
                  <td>₱{item.price.toFixed(2)}</td>
                  <td>{item.quantity}</td>
                  <td>₱{(item.price * item.quantity).toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        <hr/>

        <h3>Payment Method 💳</h3>
        <div className="payment-options">
          <label>
            <input
              type="radio"
              value="cod"
              checked={paymentMethod === "cod"}
              onChange={(e) => setPaymentMethod(e.target.value)}
            />
            **COD** (Cash on Delivery)
          </label>
          <label>
            <input
              type="radio"
              value="gcash"
              checked={paymentMethod === "gcash"}
              onChange={(e) => setPaymentMethod(e.target.value)}
            />
            GCash
          </label>
        </div>

        <hr/>

        <div className="checkout-summary">
          <div>
            <span>Merchandise Subtotal</span>
            <span>₱{merchandiseSubtotal.toFixed(2)}</span>
          </div>
          <div>
            <span>Shipping Fee</span>
            <span>₱{shippingSubtotal.toFixed(2)}</span>
          </div>
          <div className="total-payment">
            <span>Total Payment</span>
            <span>**₱{totalPayment.toFixed(2)}**</span>
          </div>
        </div>

        <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "20px" }}>
          <button className="place-order-btn" onClick={handlePlaceOrder}>
            PLACE ORDER
          </button>
        </div>
      </div>
    </div>
  );
}

export default Checkout;