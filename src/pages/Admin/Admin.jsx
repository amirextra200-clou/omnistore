import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import './Admin.css';

const getCategoryColor = (category) => {
  const catUpper = category.toUpperCase();
  if (catUpper.includes('SKIN')) return '#831843';
  if (catUpper.includes('HAIR')) return '#064e3b';
  if (catUpper.includes('FASHION')) return '#312e81';
  if (catUpper.includes('WATCH')) return '#451a03';
  return '#1a2238';
};

const Admin = ({ products = [], addProduct, deleteProduct }) => {
  const [productName, setProductName] = useState('');
  const [category, setCategory] = useState('Watches');
  const [price, setPrice] = useState('');
  const [stockQuantity, setStockQuantity] = useState('1');
  const [imageUrl, setImageUrl] = useState('');
  const [imagePreview, setImagePreview] = useState(null);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!productName || !price) return;

    const newProduct = {
      id: Date.now(),
      title: productName,
      category: category.toUpperCase(),
      price: parseFloat(price),
      stock: parseInt(stockQuantity, 10) || 1,
      image: imagePreview || imageUrl || '',
      icon: '🛍️',
      color: getCategoryColor(category),
    };

    if (addProduct) addProduct(newProduct);

    setProductName('');
    setPrice('');
    setStockQuantity('1');
    setImageUrl('');
    setImagePreview(null);
  };

  return (
    <div className="admin-wrapper">
      <nav className="admin-navbar">
        <div className="admin-brand">
          <span className="admin-brand-icon">🛍️</span>
          <h2 className="admin-brand-title">OmniStore Admin</h2>
        </div>
        <div className="admin-nav-links">
          <Link to="/" className="admin-nav-link">Store Front</Link>
          <Link to="/admin" className="admin-nav-link active">Admin Panel</Link>
        </div>
      </nav>

      <div className="admin-card">
        <div className="admin-section-header">
          <h2 className="admin-section-title">
            <span className="admin-plus-icon">+</span> Add New Product
          </h2>
        </div>

        <form onSubmit={handleSubmit} className="admin-form">
          <div className="admin-form-grid">
            <div>
              <label className="admin-label">Product Name</label>
              <input
                type="text"
                placeholder="Rolex watch"
                value={productName}
                onChange={(e) => setProductName(e.target.value)}
                className="admin-input"
                required
              />
            </div>

            <div>
              <label className="admin-label">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="admin-select"
              >
                <option value="Watches">Watches</option>
                <option value="Electronics">Electronics</option>
                <option value="Skincare">Skincare</option>
                <option value="Hair Care">Hair Care</option>
                <option value="Fashion">Fashion</option>
              </select>
            </div>

            <div>
              <label className="admin-label">Price ($)</label>
              <input
                type="number"
                step="0.01"
                placeholder="400.00"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="admin-input"
                required
              />
            </div>

            <div>
              <label className="admin-label">Stock Quantity</label>
              <input
                type="number"
                placeholder="1"
                value={stockQuantity}
                onChange={(e) => setStockQuantity(e.target.value)}
                className="admin-input"
              />
            </div>
          </div>

          <div className="admin-image-group">
            <label className="admin-label">Product Image (Browse File OR Enter URL)</label>
            <div className="admin-image-inputs">
              <label className="admin-file-btn">
                Choose File
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  style={{ display: 'none' }}
                />
              </label>
              <span className="admin-file-status">
                {imagePreview ? 'File selected' : 'no file chosen'}
              </span>
              <span className="admin-or-text">OR</span>
              <input
                type="text"
                placeholder="https://example.com/image.jpg"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                className="admin-url-input"
              />
            </div>

            {(imagePreview || imageUrl) && (
              <div className="admin-preview-box">
                <img
                  src={imagePreview || imageUrl}
                  alt="Preview"
                  className="admin-preview-img"
                />
              </div>
            )}
          </div>

          <button type="submit" className="admin-submit-btn">
            Add Product to Store
          </button>
        </form>

        <hr className="admin-divider" />

        <h3 className="admin-manage-title">
          Manage Existing Products ({products.length})
        </h3>

        {products.length === 0 ? (
          <p className="admin-empty-text">No products available in store.</p>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Category</th>
                <th>Price</th>
                <th className="text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id}>
                  <td className="td-title">{p.title}</td>
                  <td className="td-category">{p.category}</td>
                  <td className="td-price">${Number(p.price).toFixed(2)}</td>
                  <td className="text-right">
                    <button
                      onClick={() => deleteProduct && deleteProduct(p.id)}
                      className="admin-delete-btn"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default Admin;