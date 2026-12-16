import React, { useState } from 'react';
import Navbar from "../../components/Navbar/Navbar";
import { filterProductsList } from "../../utils/cartHelpers";
import './Home.css';

const CATEGORIES = ['All', 'Electronics', 'Skincare', 'Hair Care', 'Fashion', 'Watches'];

const Home = ({ products, loading, addToCart, addedItems, totalCartCount }) => {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredProducts = filterProductsList(products, selectedCategory, searchQuery);

  return (
    <div className="home-wrapper">
      <Navbar
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        totalCartCount={totalCartCount}
      />

      <main className="home-main">
        <div className="home-container">
          <h2 className="home-heading">Explore Products</h2>

          <div className="category-pills">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`category-pill-btn ${selectedCategory === cat ? 'active' : ''}`}
              >
                {cat}
              </button>
            ))}
          </div>

          {loading ? (
            <p className="status-message">Loading products from Firebase...</p>
          ) : filteredProducts.length === 0 ? (
            <p className="status-message">No products found in database.</p>
          ) : (
            <div className="products-grid">
              {filteredProducts.map((product) => {
                const isAdded = addedItems[product.id];

                return (
                  <div key={product.id} className="product-card">
                    <div
                      className="product-banner"
                      style={{ backgroundColor: product.color || '#1a2238' }}
                    >
                      {product.image ? (
                        <img
                          src={product.image}
                          alt={product.title}
                          className="product-banner-img"
                        />
                      ) : (
                        <>
                          <span className="product-banner-icon">{product.icon || '📦'}</span>
                          <span className="product-banner-title">{product.title}</span>
                        </>
                      )}
                    </div>

                    <div className="product-details">
                      <h4 className="product-title">{product.title}</h4>
                      <span className="product-category">{product.category}</span>
                      <p className="product-price">
                        ${Number(product.price || 0).toFixed(2)}
                      </p>

                      <button
                        onClick={() => addToCart(product)}
                        className={`add-to-cart-btn ${isAdded ? 'added' : ''}`}
                      >
                        {isAdded ? 'Added ✓' : 'Add to Cart'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>

      <footer className="home-footer">
        <p>© {new Date().getFullYear()} OmniStore Mart. All Rights Reserved.</p>
      </footer>
    </div>
  );
};

export default Home;