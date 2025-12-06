import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "./ProfilePage.css";

const API_BASE_URL = "http://localhost:8082/api";

const ProfilePage = () => {
  const [user, setUser] = useState(null);
  const [editing, setEditing] = useState(false);
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProfile = async () => {
      const token = localStorage.getItem("token");
      if (!token) {
        navigate("/login");
        return;
      }

      try {
        const response = await axios.get(`${API_BASE_URL}/profile`, {
          headers: { Authorization: token },
        });
        setUser(response.data);
        setAddress(response.data.address || "");
        setPhone(response.data.phone || "");
      } catch (err) {
        console.error(err);
        navigate("/login");
      }
    };

    fetchProfile();
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/");
  };

  const handleSaveShipping = async () => {
    const token = localStorage.getItem("token");
    try {
      const res = await axios.post(
        `${API_BASE_URL}/profile/shipping`,
        { address, phone },
        { headers: { Authorization: token } }
      );
      setUser((prev) => ({ ...prev, address: res.data.address, phone: res.data.phone }));
      setEditing(false);
      alert("Shipping info updated!");
    } catch (err) {
      console.error(err);
      alert("Failed to update shipping info.");
    }
  };

  if (!user) return <p>Loading...</p>;

  return (
    <div className="profile-page">
      <h1>My Profile</h1>
      <p><strong>Name:</strong> {user.name}</p>
      <p><strong>Email:</strong> {user.email}</p>
      <p><strong>Role:</strong> {user.role}</p>

      {/* Editable Shipping Info */}
      <div className="shipping-info">
        <h2>Shipping Information</h2>
        {editing ? (
          <div>
            <div>
              <label>Address:</label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />
            </div>
            <div>
              <label>Phone:</label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>
            <button onClick={handleSaveShipping}>Save</button>
            <button onClick={() => setEditing(false)}>Cancel</button>
          </div>
        ) : (
          <div>
            <p><strong>Address:</strong> {user.address || "Not set"}</p>
            <p><strong>Phone:</strong> {user.phone || "Not set"}</p>
            <button onClick={() => setEditing(true)}>Edit Shipping Info</button>
          </div>
        )}
      </div>

      {/* Cart info */}
      <div className="cart-info">
        <h2>My Cart</h2>
        {user.cart_items && user.cart_items.length > 0 ? (
          <ul>
            {user.cart_items.map((item) => (
              <li key={item.id}>
                {item.product.name} x {item.quantity}
              </li>
            ))}
          </ul>
        ) : (
          <p>Your cart is empty.</p>
        )}
      </div>

      <button className="logout-btn" onClick={handleLogout}>Logout</button>
    </div>
  );
};

export default ProfilePage;
