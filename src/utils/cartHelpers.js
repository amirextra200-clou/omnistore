const CART_STORAGE_KEY = 'omnistore_cart';

export const loadCartFromStorage = () => {
  try {
    const savedCart = localStorage.getItem(CART_STORAGE_KEY);
    return savedCart ? JSON.parse(savedCart) : [];
  } catch {
    return [];
  }
};

export const saveCartToStorage = (cart) => {
  localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
};

export const addItemToCart = (cart, product) => {
  const existingItem = cart.find((item) => item.id === product.id);
  if (existingItem) {
    return cart.map((item) =>
      item.id === product.id
        ? { ...item, quantity: (item.quantity || 1) + 1 }
        : item
    );
  }
  return [...cart, { ...product, quantity: 1 }];
};

export const updateItemQuantity = (cart, id, newQty) => {
  if (newQty < 1) return cart;
  return cart.map((item) =>
    item.id === id ? { ...item, quantity: newQty } : item
  );
};

export const removeItemFromCart = (cart, id) => {
  return cart.filter((item) => item.id !== id);
};

export const calculateTotalCartCount = (cart) => {
  return cart.reduce((sum, item) => sum + (item.quantity || 1), 0);
};

export const filterProductsList = (products, selectedCategory, searchQuery) => {
  return products.filter((product) => {
    const categoryStr = product.category || '';
    const catMatch =
      selectedCategory === 'All' ||
      categoryStr.toLowerCase().replace(/\s+/g, '') ===
        selectedCategory.toLowerCase().replace(/\s+/g, '');
    const titleStr = product.title || '';
    const searchMatch = titleStr
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    return catMatch && searchMatch;
  });
};
export const calculateCartTotal = (cartItems) => {
  const safeItems = Array.isArray(cartItems) ? cartItems : [];
  return safeItems
    .reduce(
      (total, item) =>
        total + (Number(item?.price) || 0) * (Number(item?.quantity) || 1),
      0
    )
    .toFixed(2);
};