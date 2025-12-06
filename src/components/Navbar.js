import React, { useState } from "react";
import { Link } from "react-router-dom";
import "./Navbar.css";
import { FaShoppingCart, FaUser, FaBars, FaTimes } from "react-icons/fa";

const Navbar = () => {
  const [menuOpen, setMenuOpen] = useState(false);

  const toggleMenu = () => setMenuOpen(!menuOpen);
  const closeMenu = () => setMenuOpen(false);

  return (
    <div className="nav-outer">
      <div className="nav-inner">
        <Link to="/" className="logo" onClick={closeMenu}>
          <span>e</span>Store
        </Link>

        {/* Navigation Links */}
        <ul className={`nav-links ${menuOpen ? "active" : ""}`}>
          <li>
            <Link to="/" onClick={closeMenu}>HOME</Link>
          </li>
          <li>
            <Link to="/categories" onClick={closeMenu}>CATEGORIES</Link>
          </li>
        </ul>

        {/* Right Icons */}
        <div className="nav-right">
          <div className="search-pill">
            <input type="text" placeholder=" " aria-label="search" />
          </div>

          <div className="icon-circle" title="Account">
            <FaUser />
          </div>

          <div className="icon-section">
            <Link to="/cart" className="icon-circle" title="Cart">
              <FaShoppingCart />
            </Link>
          </div>

          {/* Hamburger Menu for Mobile */}
          <div className="hamburger-icon" onClick={toggleMenu}>
            {menuOpen ? <FaTimes /> : <FaBars />}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Navbar;
