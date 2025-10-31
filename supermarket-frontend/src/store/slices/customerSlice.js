import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { customerAPI } from '../../services/api'
import toast from 'react-hot-toast'

// Async thunks
export const fetchCustomers = createAsyncThunk(
  'customers/fetchCustomers',
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await customerAPI.getCustomers(params)
      return response.data
    } catch (error) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to fetch customers')
    }
  }
)

export const fetchCustomer = createAsyncThunk(
  'customers/fetchCustomer',
  async (id, { rejectWithValue }) => {
    try {
      const response = await customerAPI.getCustomer(id)
      return response.data
    } catch (error) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to fetch customer')
    }
  }
)

export const createCustomer = createAsyncThunk(
  'customers/createCustomer',
  async (customerData, { rejectWithValue }) => {
    try {
      const response = await customerAPI.createCustomer(customerData)
      toast.success('Customer created successfully!')
      return response.data
    } catch (error) {
      return rejectWithValue(error.response?.data || 'Failed to create customer')
    }
  }
)

export const updateCustomer = createAsyncThunk(
  'customers/updateCustomer',
  async ({ id, customerData }, { rejectWithValue }) => {
    try {
      const response = await customerAPI.updateCustomer(id, customerData)
      toast.success('Customer updated successfully!')
      return response.data
    } catch (error) {
      return rejectWithValue(error.response?.data || 'Failed to update customer')
    }
  }
)

export const deleteCustomer = createAsyncThunk(
  'customers/deleteCustomer',
  async (id, { rejectWithValue }) => {
    try {
      await customerAPI.deleteCustomer(id)
      toast.success('Customer deleted successfully!')
      return id
    } catch (error) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to delete customer')
    }
  }
)

const initialState = {
  customers: [],
  currentCustomer: null,
  loading: false,
  error: null,
  pagination: {
    count: 0,
    next: null,
    previous: null,
  },
}

const customerSlice = createSlice({
  name: 'customers',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null
    },
    clearCurrentCustomer: (state) => {
      state.currentCustomer = null
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch Customers
      .addCase(fetchCustomers.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchCustomers.fulfilled, (state, action) => {
        state.loading = false
        state.customers = action.payload.results || action.payload
        state.pagination = {
          count: action.payload.count || action.payload.length,
          next: action.payload.next,
          previous: action.payload.previous,
        }
        state.error = null
      })
      .addCase(fetchCustomers.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
        toast.error(action.payload)
      })
      
      // Fetch Single Customer
      .addCase(fetchCustomer.fulfilled, (state, action) => {
        state.currentCustomer = action.payload
      })
      
      // Create Customer
      .addCase(createCustomer.fulfilled, (state, action) => {
        state.customers.unshift(action.payload)
      })
      
      // Update Customer
      .addCase(updateCustomer.fulfilled, (state, action) => {
        const index = state.customers.findIndex(c => c.id === action.payload.id)
        if (index !== -1) {
          state.customers[index] = action.payload
        }
        if (state.currentCustomer?.id === action.payload.id) {
          state.currentCustomer = action.payload
        }
      })
      
      // Delete Customer
      .addCase(deleteCustomer.fulfilled, (state, action) => {
        state.customers = state.customers.filter(c => c.id !== action.payload)
        if (state.currentCustomer?.id === action.payload) {
          state.currentCustomer = null
        }
      })
  },
})

export const { clearError, clearCurrentCustomer } = customerSlice.actions
export default customerSlice.reducer


