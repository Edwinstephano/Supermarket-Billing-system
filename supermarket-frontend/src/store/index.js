import { configureStore } from '@reduxjs/toolkit'
import authSlice from './slices/authSlice'
import productSlice from './slices/productSlice'
import customerSlice from './slices/customerSlice'
import billSlice from './slices/billSlice'
import cartSlice from './slices/cartSlice'
import userSlice from './slices/userSlice'

export const store = configureStore({
  reducer: {
  auth: authSlice,
  products: productSlice,
  customers: customerSlice,
  bills: billSlice,
  cart: cartSlice,
  users: userSlice,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['persist/PERSIST'],
      },
    }),
})


