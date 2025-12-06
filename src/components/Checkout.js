import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import "./Checkout.css";
import { useCart } from "../context/CartContext";

// Ensure this matches your Laravel API address
const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || "http://localhost:8082";

function Checkout() {
  const location = useLocation();
  const navigate = useNavigate();
  // Get removeFromCart from context to clear items on successful order
  const { removeFromCart } = useCart(); 

  const cartItems = location.state?.cartItems || [];

  // STATE FOR CUSTOMER DETAILS (Based on Order Model fillable fields)
  const [customerDetails, setCustomerDetails] = useState({
    customer_name: "Juan Dela Cruz", // Hardcoded for this demo
    customer_email: "juan.d@example.com", // Hardcoded for this demo
    customer_phone: "09123456789", // Hardcoded for this demo
    customer_address: "123 Barangay Street, Sampaloc, Manila, Philippines", // Hardcoded for this demo
  });
  
  const [paymentMethod, setPaymentMethod] = useState("cod");

  const totalQuantity = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const merchandiseSubtotal = cartItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  let shippingSubtotal = totalQuantity * 36;
  if (merchandiseSubtotal > 1000) shippingSubtotal += 70; // Example shipping logic

  const totalPayment = merchandiseSubtotal + shippingSubtotal;

  const handlePlaceOrder = async () => {
    if (cartItems.length === 0) {
      alert("No items selected for checkout.");
      return;
    }

    // Construct the data payload for the OrderController@store endpoint
    const orderData = {
      // Order details (maps to Order model's fillable fields)
      customer_name: customerDetails.customer_name,
      customer_email: customerDetails.customer_email,
      customer_phone: customerDetails.customer_phone,
      customer_address: customerDetails.customer_address,
      
      // Totals
      total_amount: totalPayment,
      status: "Pending", // Default status

      // Order Items (maps to OrderItem model's expected structure)
      order_items: cartItems.map(item => ({
        product_id: item.id,
        quantity: item.quantity,
        price_at_purchase: item.price, // Use current price in cart
      })),

      // Include payment method for context
      payment_method: paymentMethod, 
    };

    try {
      // POST request handled by OrderController@store
      const response = await fetch(`${API_BASE_URL}/api/orders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          // Add Authorization header if authentication is implemented
        },
        body: JSON.stringify(orderData),
      });

      if (!response.ok) {
        // Attempt to get detailed error from the server
        const errorDetail = await response.json().catch(() => ({ message: 'No detailed error message from server.' }));
        console.error("Order API Error:", errorDetail);
        throw new Error(`Order placement failed! Status: ${response.status}. Details: ${errorDetail.message}`);
      }

      // Successful order placement
      const result = await response.json();
      console.log("Order placed successfully:", result);
      
      alert("Order placed successfully! Order ID: " + (result.id || 'N/A'));

      // CLEAR ITEMS FROM CART CONTEXT on successful order
      cartItems.forEach(item => {
        removeFromCart(item.id);
      });

      // Navigate to home or a confirmation page
      navigate("/"); 

    } catch (e) {
      console.error("Error placing order:", e);
      alert("Failed to place order. Please check the backend API. Error: " + e.message);
    }
  };

  return (
    <div className="checkout-container">
      <h2>CHECKOUT</h2>
      <div className="checkout-card">
        {/* Customer Address Section */}
        <div className="address-section">
          <strong>Delivery Address:</strong>{" "}
          {customerDetails.customer_name}, {customerDetails.customer_address},
          {customerDetails.customer_phone}
        </div>

        <h3>Products Ordered</h3>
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
                  <td
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "10px",
                    }}
                  >
                    <img src={item.image} alt={item.name} width="50" />
                    {item.name}
                  </td>
                  <td>₱{item.price}</td>
                  <td>{item.quantity}</td>
                  <td>₱{(item.price * item.quantity).toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h3>Payment Method</h3>
        <div className="payment-options">
          <label>
            <input
              type="radio"
              value="cod"
              checked={paymentMethod === "cod"}
              onChange={(e) => setPaymentMethod(e.target.value)}
            />
            COD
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
            <span>₱{totalPayment.toFixed(2)}</span>
          </div>
        </div>

        <div
          style={{ display: "flex", justifyContent: "flex-end", marginTop: "20px" }}
        >
          <button className="place-order-btn" onClick={handlePlaceOrder}>
            PLACE ORDER
          </button>
        </div>
      </div>
    </div>
  );
}

export default Checkout;