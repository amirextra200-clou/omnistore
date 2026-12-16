import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from "../../components/Navbar/Navbar";
import { calculateCartTotal, calculateTotalCartCount } from '../../utils/cartHelpers';
import { placeOrderInDB } from '../../utils/orderService';
import './Cart.css';

const Cart = ({ cartItems = [], updateQuantity, removeFromCart, clearCart }) => {
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [orderDetails, setOrderDetails] = useState(null);
  const [loading, setLoading] = useState(false);

  const safeItems = Array.isArray(cartItems) ? cartItems : [];
  const totalAmount = calculateCartTotal(safeItems);
  const totalCartCount = calculateTotalCartCount(safeItems);

  const handlePlaceOrder = async () => {
    if (safeItems.length === 0 || loading) return;
    setLoading(true);

    try {
      const details = await placeOrderInDB(safeItems, totalAmount, totalCartCount);
      setOrderDetails(details);
      setOrderPlaced(true);
      if (clearCart) clearCart();
    } catch (error) {
      console.error('Error saving order to Firebase:', error);
      alert('Failed to place order. Please check your connection.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="cart-wrapper">
      <div>
        <Navbar totalCartCount={totalCartCount} showSearch={false} />

        <div className="cart-container">
          {orderPlaced ? (
            <div className="order-success-card">
              <div className="order-success-icon">✓</div>
              <h2 className="order-success-title">Order Placed Successfully!</h2>
              <p className="order-success-subtitle">
                Thank you for your purchase. Your order has been securely saved to the cloud database.
              </p>

              <div className="order-details-box">
                <p><strong>Order Number:</strong> {orderDetails?.orderId}</p>
                <p><strong>Total Amount:</strong> ${orderDetails?.total}</p>
                <p><strong>Estimated Delivery:</strong> 3-5 Business Days 🚚</p>
              </div>

              <Link
                to="/"
                onClick={() => setOrderPlaced(false)}
                className="continue-shopping-btn"
              >
                Continue Shopping 🛍️
              </Link>
            </div>
          ) : (
            <>
              <h2 className="cart-heading">🛒 Shopping Cart</h2>

              {safeItems.length === 0 ? (
                <div className="empty-cart-box">
                  <h3 className="empty-cart-title">Your cart is empty!</h3>
                  <p className="empty-cart-text">Add some products to see them here.</p>
                  <Link to="/" className="continue-shopping-btn">
                    Go to Store Front 🛍️
                  </Link>
                </div>
              ) : (
                <div>
                  {safeItems.map((item, index) => {
                    const currentQty = item?.quantity || 1;
                    const itemPrice = Number(item?.price) || 0;

                    return (
                      <div key={item?.id || index} className="cart-item-card">
                        <div className="cart-item-info">
                          <h3 className="cart-item-title">
                            {item?.title || item?.name || 'Product'}
                          </h3>
                          <p className="cart-item-price">${itemPrice.toFixed(2)}</p>
                        </div>

                        <div className="cart-qty-controls">
                          <button
                            onClick={() => updateQuantity && updateQuantity(item.id, currentQty - 1)}
                            disabled={currentQty <= 1}
                            className="qty-btn"
                          >
                            -
                          </button>
                          <span className="qty-text">Qty: {currentQty}</span>
                          <button
                            onClick={() => updateQuantity && updateQuantity(item.id, currentQty + 1)}
                            className="qty-btn"
                          >
                            +
                          </button>
                        </div>

                        <div className="cart-item-subtotal">
                          ${(itemPrice * currentQty).toFixed(2)}
                        </div>

                        <div className="cart-item-actions">
                          <button
                            onClick={() => removeFromCart && removeFromCart(item.id)}
                            className="remove-item-btn"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    );
                  })}

                  <div className="cart-summary-box">
                    <button
                      onClick={() => clearCart && clearCart()}
                      className="clear-cart-btn"
                    >
                      Clear Cart
                    </button>

                    <div className="checkout-box">
                      <h3 className="cart-total-text">Total: ${totalAmount}</h3>
                      <button
                        onClick={handlePlaceOrder}
                        disabled={loading}
                        className="place-order-btn"
                      >
                        {loading ? 'Processing...' : 'Place Order 🚀'}
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      <footer className="cart-footer">
        <p>© {new Date().getFullYear()} OmniStore Mart. All Rights Reserved.</p>
      </footer>
    </div>
  );
};

export default Cart;