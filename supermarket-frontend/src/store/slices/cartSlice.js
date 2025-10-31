import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  items: [],
  total: 0,
  itemCount: 0,
};

// Load initial state from localStorage
const getCartStorageKey = () => {
  try {
    const currentUserId = localStorage.getItem('current_user_id');
    return currentUserId ? `cart_${currentUserId}` : 'cart';
  } catch {
    return 'cart';
  }
};

const loadCartFromStorage = () => {
  const savedCart = localStorage.getItem(getCartStorageKey());
  if (savedCart) {
    const parsedCart = JSON.parse(savedCart);
    return {
      items: parsedCart.items || [],
      total: parsedCart.total || 0,
      itemCount: parsedCart.itemCount || 0,
    };
  }
  return initialState;
};

const saveCartToStorage = (state) => {
  localStorage.setItem(getCartStorageKey(), JSON.stringify(state));
};

const cartSlice = createSlice({
  name: 'cart',
  initialState: loadCartFromStorage(),
  reducers: {
    hydrateCartFromStorage: (state) => {
      const persisted = loadCartFromStorage();
      state.items = persisted.items;
      state.total = persisted.total;
      state.itemCount = persisted.itemCount;
    },
    addToCart: (state, action) => {
      const { product, quantity } = action.payload;
      const existingItem = state.items.find(item => item.product.id === product.id);

      if (existingItem) {
        // Update quantity if item exists
        if (existingItem.quantity + quantity <= product.stock_quantity) {
          existingItem.quantity += quantity;
          existingItem.subtotal = existingItem.quantity * existingItem.price;
        } else {
          throw new Error(`Cannot add ${product.name}: insufficient stock`);
        }
      } else {
        // Add new item
        if (quantity <= product.stock_quantity) {
          state.items.push({
            product,
            quantity,
            price: product.price,
            subtotal: product.price * quantity,
          });
        } else {
          throw new Error(`Cannot add ${product.name}: insufficient stock`);
        }
      }

      // Update total and itemCount
      state.itemCount = state.items.reduce((sum, item) => sum + item.quantity, 0);
      state.total = state.items.reduce((sum, item) => sum + item.subtotal, 0);
      saveCartToStorage(state);
    },
    updateQuantity: (state, action) => {
      const { productId, quantity } = action.payload;
      const item = state.items.find(item => item.product.id === productId);

      if (item && quantity > 0) {
        if (quantity <= item.product.stock_quantity) {
          item.quantity = quantity;
          item.subtotal = item.quantity * item.price;
        } else {
          throw new Error(`Cannot update quantity for ${item.product.name}: insufficient stock`);
        }
      } else if (item && quantity <= 0) {
        // Remove item if quantity is 0 or less
        state.items = state.items.filter(item => item.product.id !== productId);
      }

      // Recalculate totals
      state.itemCount = state.items.reduce((sum, item) => sum + item.quantity, 0);
      state.total = state.items.reduce((sum, item) => sum + item.subtotal, 0);
      saveCartToStorage(state);
    },
    removeFromCart: (state, action) => {
      const productId = action.payload;
      state.items = state.items.filter(item => item.product.id !== productId);

      // Recalculate totals
      state.itemCount = state.items.reduce((sum, item) => sum + item.quantity, 0);
      state.total = state.items.reduce((sum, item) => sum + item.subtotal, 0);
      saveCartToStorage(state);
    },
    clearCart: (state) => {
      state.items = [];
      state.total = 0;
      state.itemCount = 0;
      saveCartToStorage(state);
    },
  },
});

export const { addToCart, updateQuantity, removeFromCart, clearCart, hydrateCartFromStorage } = cartSlice.actions;
export default cartSlice.reducer;