import React, { useState } from "react";
import axios from "axios";
import "./Login.css";

export default function Register({ setIsRegister }) {
  const [form, setForm] = useState({
    username: "",
    email: "",
    password: ""
  });

  const [error, setError] = useState(""); // For showing error messages

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError(""); // reset error

    try {
      const response = await axios.post("http://localhost:8082/api/register", {
        name: form.username,
        email: form.email,
        password: form.password,
        role: "customer" // default role
      });

      // Check for success status
      if (response.status === 201 || response.status === 200) {
        alert("Registered successfully!");
        setForm({ username: "", email: "", password: "" });
        setIsRegister(false); // Switch to login panel
      }
    } catch (err) {
      if (err.response && err.response.data) {
        // Show Laravel validation or API message
        setError(err.response.data.message || "Registration failed");
      } else {
        setError("Registration failed. Please try again.");
      }
    }
  };

  return (
    <>
      {/* LEFT SIDE (Register form) */}
      <div className="login-left">
        <h2>Register</h2>
        <form onSubmit={handleRegister}>
          <div className="input-box">
            <input
              name="username"
              type="text"
              placeholder="Username"
              value={form.username}
              onChange={handleChange}
              required
            />
          </div>
          <div className="input-box">
            <input
              name="email"
              type="email"
              placeholder="Email"
              value={form.email}
              onChange={handleChange}
              required
            />
          </div>
          <div className="input-box">
            <input
              name="password"
              type="password"
              placeholder="Password"
              value={form.password}
              onChange={handleChange}
              required
            />
          </div>
          {error && <p style={{ color: "red" }}>{error}</p>}
          <button className="login-btn" type="submit">
            REGISTER
          </button>
        </form>
      </div>

      {/* RIGHT SIDE (Welcome panel) */}
      <div className="login-right">
        <h1>Hello, Welcome</h1>
        <p>Already have an account?</p>
        <button className="register-btn" onClick={() => setIsRegister(false)}>
          Login
        </button>
      </div>
    </>
  );
}
