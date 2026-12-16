import React from 'react';
import { Link } from 'react-router-dom';
import './Navbar.css';

const Navbar = ({ searchQuery, setSearchQuery, totalCartCount, showSearch = true }) => {
  return (
    <nav className="navbar-header">
      <Link to="/" className="navbar-brand">
        <span className="navbar-brand-icon">🛍️</span>
        <h2 className="navbar-brand-title">OmniStore</h2>
      </Link>

      {showSearch && (
        <input
          type="text"
          placeholder="Search products..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="navbar-search-input"
        />
      )}

      <div className="navbar-links">
        <Link to="/" className="navbar-link">Home</Link>
        <Link to="/admin" className="navbar-admin-link">Admin Panel</Link>
        <Link to="/cart" className="navbar-cart-btn">
          🛒 Cart ({totalCartCount})
        </Link>
      </div>
    </nav>
  );
};

export default Navbar;