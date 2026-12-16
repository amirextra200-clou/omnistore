import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from './pages/Home/Home';
import Cart from './pages/Cart/Cart';
import Admin from './pages/Admin/Admin';
import AiChat from './components/AiChat/AiChat';
import {
  fetchProductsFromDB,
  addProductToDB,
  deleteProductFromDB,
} from './utils/productService';
import {
  loadCartFromStorage,
  saveCartToStorage,
  addItemToCart,
  updateItemQuantity,
  removeItemFromCart,
  calculateTotalCartCount,
} from './utils/cartHelpers';
import './App.css';

function App() {
  const [cart, setCart] = useState(loadCartFromStorage);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [addedItems, setAddedItems] = useState({});

  // Fetch products from Firebase Firestore on load
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const productsList = await fetchProductsFromDB();
        setProducts(productsList);
      } catch (error) {
        console.error('Error fetching products from Firestore: ', error);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  // Save cart changes to localStorage
  useEffect(() => {
    saveCartToStorage(cart);
  }, [cart]);

  const addToCart = (product) => {
    setCart((prevCart) => addItemToCart(prevCart, product));

    setAddedItems((prev) => ({ ...prev, [product.id]: true }));
    setTimeout(() => {
      setAddedItems((prev) => ({ ...prev, [product.id]: false }));
    }, 1500);
  };

  const updateQuantity = (id, newQty) => {
    setCart((prevCart) => updateItemQuantity(prevCart, id, newQty));
  };

  const removeFromCart = (id) => {
    setCart((prevCart) => removeItemFromCart(prevCart, id));
  };

  const clearCart = () => setCart([]);

  // Add product to Firebase Firestore
  const addProduct = async (newProduct) => {
    try {
      const createdProduct = await addProductToDB(newProduct);
      setProducts((prev) => [createdProduct, ...prev]);
    } catch (error) {
      console.error('Error adding product to Firestore: ', error);
    }
  };

  // Delete product from Firebase Firestore
  const deleteProduct = async (id) => {
    try {
      await deleteProductFromDB(id);
      setProducts((prev) => prev.filter((p) => p.id !== id));
    } catch (error) {
      console.error('Error deleting product from Firestore: ', error);
    }
  };

  const totalCartCount = calculateTotalCartCount(cart);

  return (
    <Router>
      <Routes>
        <Route
          path="/"
          element={
            <Home
              products={products}
              loading={loading}
              addToCart={addToCart}
              addedItems={addedItems}
              totalCartCount={totalCartCount}
            />
          }
        />

        <Route
          path="/admin"
          element={
            <Admin
              products={products}
              addProduct={addProduct}
              deleteProduct={deleteProduct}
            />
          }
        />

        <Route
          path="/cart"
          element={
            <Cart
              cartItems={cart}
              updateQuantity={updateQuantity}
              removeFromCart={removeFromCart}
              clearCart={clearCart}
            />
          }
        />
      </Routes>

      <AiChat />
    </Router>
  );
}

export default App;