import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { authAPI } from '../../services/api'
import toast from 'react-hot-toast'

// Async thunks
export const login = createAsyncThunk(
  'auth/login',
  async ({ username, password }, { rejectWithValue }) => {
    try {
      const response = await authAPI.login({ username, password })
      const data = response.data || {}
      const access = data?.tokens?.access || data?.access || data?.access_token
      const refresh = data?.tokens?.refresh || data?.refresh || data?.refresh_token
      if (access) localStorage.setItem('access_token', access)
      if (refresh) localStorage.setItem('refresh_token', refresh)
      return data
    } catch (error) {
      return rejectWithValue(error.response?.data?.detail || 'Login failed')
    }
  }
)

export const register = createAsyncThunk(
  'auth/register',
  async (userData, { rejectWithValue }) => {
    try {
      const response = await authAPI.register(userData)
      const data = response.data || {}
      const access = data?.tokens?.access || data?.access || data?.access_token
      const refresh = data?.tokens?.refresh || data?.refresh || data?.refresh_token
      if (access) localStorage.setItem('access_token', access)
      if (refresh) localStorage.setItem('refresh_token', refresh)
      return data
    } catch (error) {
      return rejectWithValue(error.response?.data || 'Registration failed')
    }
  }
)

export const checkAuth = createAsyncThunk(
  'auth/checkAuth',
  async (_, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem('access_token')
      if (!token) {
        throw new Error('No token found')
      }
      const response = await authAPI.getProfile()
      return response.data
    } catch (error) {
      localStorage.removeItem('access_token')
      localStorage.removeItem('refresh_token')
      return rejectWithValue('Not authenticated')
    }
  }
)

export const logout = createAsyncThunk(
  'auth/logout',
  async (_, { rejectWithValue }) => {
    try {
      localStorage.removeItem('access_token')
      localStorage.removeItem('refresh_token')
      return true
    } catch (error) {
      return rejectWithValue('Logout failed')
    }
  }
)

const initialState = {
  user: null,
  isAuthenticated: false,
  loading: false,
  error: null,
}

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      // Login
      .addCase(login.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(login.fulfilled, (state, action) => {
        state.loading = false
        state.isAuthenticated = true
        state.user = action.payload.user
        state.error = null
        try {
          if (action.payload?.user?.id != null) {
            localStorage.setItem('current_user_id', String(action.payload.user.id))
          }
        } catch {}
        toast.success('Login successful!')
      })
      .addCase(login.rejected, (state, action) => {
        state.loading = false
        state.isAuthenticated = false
        state.user = null
        state.error = action.payload
        let msg = action.payload;
        if (typeof msg === 'object' && msg !== null) {
          msg = Object.entries(msg)
            .map(([field, messages]) =>
              Array.isArray(messages)
                ? messages.map((m) => `${field}: ${m}`).join(', ')
                : `${field}: ${messages}`
            )
            .join(', ');
        }
        toast.error(msg);
      })
      
      // Register
      .addCase(register.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(register.fulfilled, (state, action) => {
        state.loading = false
        state.isAuthenticated = true
        state.user = action.payload.user
        state.error = null
        try {
          if (action.payload?.user?.id != null) {
            localStorage.setItem('current_user_id', String(action.payload.user.id))
          }
        } catch {}
        toast.success('Registration successful!')
      })
      .addCase(register.rejected, (state, action) => {
        state.loading = false
        state.isAuthenticated = false
        state.user = null
        state.error = action.payload
        let msg = action.payload;
        if (typeof msg === 'object' && msg !== null) {
          msg = Object.entries(msg)
            .map(([field, messages]) =>
              Array.isArray(messages)
                ? messages.map((m) => `${field}: ${m}`).join(', ')
                : `${field}: ${messages}`
            )
            .join(', ');
        }
        toast.error(msg);
      })
      
      // Check Auth
      .addCase(checkAuth.pending, (state) => {
        state.loading = true
      })
      .addCase(checkAuth.fulfilled, (state, action) => {
        state.loading = false
        state.isAuthenticated = true
        state.user = action.payload
        state.error = null
      })
      .addCase(checkAuth.rejected, (state) => {
        state.loading = false
        state.isAuthenticated = false
        state.user = null
        state.error = null
      })
      
      // Logout
      .addCase(logout.fulfilled, (state) => {
        state.isAuthenticated = false
        state.user = null
        state.error = null
        try {
          localStorage.removeItem('current_user_id')
        } catch {}
        toast.success('Logged out successfully!')
      })
  },
})

export const { clearError } = authSlice.actions
export default authSlice.reducer


