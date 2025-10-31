import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { productAPI } from '../../services/api'
import toast from 'react-hot-toast'
import { fetchDashboardStats } from './billSlice'

// Async thunks
export const fetchProducts = createAsyncThunk(
  'products/fetchProducts',
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await productAPI.getProducts(params)
      return response.data
    } catch (error) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to fetch products')
    }
  }
)

export const fetchProduct = createAsyncThunk(
  'products/fetchProduct',
  async (id, { rejectWithValue }) => {
    try {
      const response = await productAPI.getProduct(id)
      return response.data
    } catch (error) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to fetch product')
    }
  }
)

export const createProduct = createAsyncThunk(
  'products/createProduct',
  async (productData, { rejectWithValue }) => {
    try {
      console.log('Creating product with data:', productData)
      const response = await productAPI.createProduct(productData)
      toast.success('Product created successfully!')
      return response.data
    } catch (error) {
      console.error('Error creating product:', error)
      const errorMessage = error.response?.data || 'Failed to create product'
      toast.error(typeof errorMessage === 'string' ? errorMessage : JSON.stringify(errorMessage))
      return rejectWithValue(errorMessage)
    }
  }
)

export const updateProduct = createAsyncThunk(
  'products/updateProduct',
  async ({ id, productData }, { rejectWithValue, dispatch }) => {
    try {
      const response = await productAPI.updateProduct(id, productData)
      toast.success('Product updated successfully!')
      // Refresh dashboard stats so low stock updates dynamically
      dispatch(fetchDashboardStats())
      return response.data
    } catch (error) {
      return rejectWithValue(error.response?.data || 'Failed to update product')
    }
  }
)

export const deleteProduct = createAsyncThunk(
  'products/deleteProduct',
  async (id, { rejectWithValue }) => {
    try {
      await productAPI.deleteProduct(id)
      toast.success('Product deleted successfully!')
      return id
    } catch (error) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to delete product')
    }
  }
)

export const fetchProductCategories = createAsyncThunk(
  'products/fetchCategories',
  async (_, { rejectWithValue }) => {
    try {
      const response = await productAPI.getCategories()
      return response.data
    } catch (error) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to fetch categories')
    }
  }
)

const initialState = {
  products: [],
  categories: [],
  currentProduct: null,
  loading: false,
  error: null,
  pagination: {
    count: 0,
    next: null,
    previous: null,
  },
}

const productSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null
    },
    clearCurrentProduct: (state) => {
      state.currentProduct = null
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch Products
      .addCase(fetchProducts.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.loading = false
        state.products = action.payload.results || action.payload
        state.pagination = {
          count: action.payload.count || action.payload.length,
          next: action.payload.next,
          previous: action.payload.previous,
        }
        state.error = null
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
        toast.error(action.payload)
      })
      
      // Fetch Single Product
      .addCase(fetchProduct.fulfilled, (state, action) => {
        state.currentProduct = action.payload
      })
      
      // Create Product
      .addCase(createProduct.fulfilled, (state, action) => {
        state.products.unshift(action.payload)
      })
      
      // Update Product
      .addCase(updateProduct.fulfilled, (state, action) => {
        const index = state.products.findIndex(p => p.id === action.payload.id)
        if (index !== -1) {
          state.products[index] = action.payload
        }
        if (state.currentProduct?.id === action.payload.id) {
          state.currentProduct = action.payload
        }
      })
      
      // Delete Product
      .addCase(deleteProduct.fulfilled, (state, action) => {
        state.products = state.products.filter(p => p.id !== action.payload)
        if (state.currentProduct?.id === action.payload) {
          state.currentProduct = null
        }
      })
      
      // Fetch Categories
      .addCase(fetchProductCategories.fulfilled, (state, action) => {
        state.categories = action.payload
      })
  },
})

export const { clearError, clearCurrentProduct } = productSlice.actions
export default productSlice.reducer

