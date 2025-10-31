import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { billAPI } from '../../services/api'
import toast from 'react-hot-toast'


export const fetchBills = createAsyncThunk(
  'bills/fetchBills',
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await billAPI.getBills(params)
      return response.data
    } catch (error) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to fetch bills')
    }
  }
)

export const fetchBill = createAsyncThunk(
  'bills/fetchBill',
  async (id, { rejectWithValue }) => {
    try {
      const response = await billAPI.getBill(id)
      return response.data
    } catch (error) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to fetch bill')
    }
  }
)

export const createBill = createAsyncThunk(
  'bills/createBill',
  async (billData, { rejectWithValue }) => {
    try {
      const response = await billAPI.createBill(billData)
      return response.data
    } catch (error) {
      return rejectWithValue(error.response?.data || 'Failed to create bill')
    }
  }
)

export const updateBill = createAsyncThunk(
  'bills/updateBill',
  async ({ id, billData }, { rejectWithValue }) => {
    try {
      const response = await billAPI.updateBill(id, billData)
      toast.success('Bill updated successfully!')
      return response.data
    } catch (error) {
      return rejectWithValue(error.response?.data || 'Failed to update bill')
    }
  }
)

export const deleteBill = createAsyncThunk(
  'bills/deleteBill',
  async (id, { rejectWithValue }) => {
    try {
      await billAPI.deleteBill(id)
      toast.success('Bill deleted successfully!')
      return id
    } catch (error) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to delete bill')
    }
  }
)

export const fetchDashboardStats = createAsyncThunk(
  'bills/fetchDashboardStats',
  async (_, { rejectWithValue }) => {
    try {
      const response = await billAPI.getDashboardStats()
      return response.data
    } catch (error) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to fetch dashboard stats')
    }
  }
)

export const fetchRecentActivity = createAsyncThunk(
  'bills/fetchRecentActivity',
  async (_, { rejectWithValue }) => {
    try {
      const response = await billAPI.getRecentActivity()
      return response.data
    } catch (error) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to fetch recent activity')
    }
  }
)

const initialState = {
  bills: [],
  currentBill: null,
  dashboardStats: null,
  recentActivity: null,
  loading: false,
  error: null,
  pagination: {
    count: 0,
    next: null,
    previous: null,
  },
}

const billSlice = createSlice({
  name: 'bills',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null
    },
    clearCurrentBill: (state) => {
      state.currentBill = null
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch Bills
      .addCase(fetchBills.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchBills.fulfilled, (state, action) => {
        state.loading = false
        state.bills = action.payload.results || action.payload
        state.pagination = {
          count: action.payload.count || action.payload.length,
          next: action.payload.next,
          previous: action.payload.previous,
        }
        state.error = null
      })
      .addCase(fetchBills.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
        toast.error(action.payload)
      })
      
      // Fetch Single Bill
      .addCase(fetchBill.fulfilled, (state, action) => {
        state.currentBill = action.payload
      })
      
      // Create Bill
      .addCase(createBill.fulfilled, (state, action) => {
        state.bills.unshift(action.payload)
      })
      
      // Update Bill
      .addCase(updateBill.fulfilled, (state, action) => {
        const index = state.bills.findIndex(b => b.id === action.payload.id)
        if (index !== -1) {
          state.bills[index] = action.payload
        }
        if (state.currentBill?.id === action.payload.id) {
          state.currentBill = action.payload
        }
      })
      
      // Delete Bill
      .addCase(deleteBill.fulfilled, (state, action) => {
        state.bills = state.bills.filter(b => b.id !== action.payload)
        if (state.currentBill?.id === action.payload) {
          state.currentBill = null
        }
      })
      
      // Dashboard Stats
      .addCase(fetchDashboardStats.fulfilled, (state, action) => {
        state.dashboardStats = action.payload
      })
      
      // Recent Activity
      .addCase(fetchRecentActivity.fulfilled, (state, action) => {
        state.recentActivity = action.payload
      })
  },
})

export const { clearError, clearCurrentBill } = billSlice.actions
export default billSlice.reducer


