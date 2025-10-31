import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { login, clearError } from '../store/slices/authSlice'
import { Eye, EyeOff } from 'lucide-react'



const USERNAME_KEY = 'login_username'

const Login = () => {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { loading, error } = useSelector((state) => state.auth)

  // Initialize username from sessionStorage so it survives remounts/reloads
  const [formData, setFormData] = useState({
    username: sessionStorage.getItem(USERNAME_KEY) || '',
    password: '',
  })

  const [showPassword, setShowPassword] = useState(false)
  const [localError, setLocalError] = useState(null)

  // Mirror store error to localError for consistent messaging
  useEffect(() => {
    if (error) {
      setLocalError('Password incorrect')
    }
  }, [error])

  // Auto-hide local error after 4s
  useEffect(() => {
    if (!localError) return
    const t = setTimeout(() => setLocalError(null), 4000)
    return () => clearTimeout(t)
  }, [localError])

  const handleChange = (e) => {
    const { name, value } = e.target

    // Update local state
    setFormData((prev) => ({ ...prev, [name]: value }))

    // Persist username to sessionStorage so it won't be lost on remount/refresh
    if (name === 'username') {
      try {
        sessionStorage.setItem(USERNAME_KEY, value)
      } catch (err) {
        // ignore storage errors (e.g., privacy mode)
      }
    }

    // Clear errors if user starts typing
    if (error) dispatch(clearError())
    if (localError) setLocalError(null)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (loading) return

    // Send only the fields required
    const result = await dispatch(login({
      username: formData.username,
      password: formData.password,
    }))

    if (result.type === 'auth/login/fulfilled') {
      // successful login — remove saved username
      try { sessionStorage.removeItem(USERNAME_KEY) } catch (err) {}
      navigate('/')
    } else {
      // failed login — clear only the password, keep username (sessionStorage keeps it)
      setFormData((prev) => ({ ...prev, password: '' }))
      setLocalError('Password incorrect')
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#06141B] via-[#11212D] to-[#253745] py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-lg w-full space-y-8 bg-white/90 backdrop-blur-xl shadow-2xl rounded-2xl p-8 border border-gray-200">
        <div>
          <h2 className="mt-2 text-center text-3xl font-extrabold bg-slate-700 bg-clip-text text-transparent">
            Luxora Mart
          </h2>
          <p className="mt-2 text-center text-m text-gray-600 font-bold">
            Sign in to your account
          </p>
        </div>

        <form className="mt-8 space-y-6" onSubmit={handleSubmit} autoComplete="on">
          <div className="rounded-md shadow-sm">
            <div>
              <label htmlFor="username" className="sr-only">Username</label>
              <input
                id="username"
                name="username"
                type="text"
                required
                autoComplete="username"
                className="appearance-none relative block w-full px-4 py-3 border border-gray-300 placeholder-gray-400 text-gray-900 rounded-t-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                placeholder="Username"
                value={formData.username}
                onChange={handleChange}
              />
            </div>

            <div className="relative">
              <label htmlFor="password" className="sr-only">Password</label>
              <input
                id="password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="current-password"
                className="appearance-none relative block w-full px-4 py-3 border border-gray-300 placeholder-gray-400 text-gray-900 rounded-b-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                placeholder="Password"
                value={formData.password}
                onChange={handleChange}
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                className="absolute inset-y-0 right-3 flex items-center text-gray-500 hover:text-gray-700 text-sm"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
               {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {(localError) && (
            <div className="text-red-600 text-sm text-center bg-red-50 border border-red-200 rounded-md p-2">
              {localError}
            </div>
          )}

          <div>
            <button
              type="submit"
              disabled={loading}
              className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-lg text-white bg-gradient-to-r from-primary-600 to-secondary-600 hover:from-primary-500 hover:to-secondary-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl transition-all duration-200"
            >
              {loading ? 'Signing in...' : 'Sign in'}
            </button>
          </div>

          <div className="text-center">
            <span className="text-sm text-gray-600">
              Don't have an account?{' '}
              <Link to="/register" className="font-medium text-primary-600 hover:text-primary-500">
                Sign up
              </Link>
            </span>
          </div>
        </form>
      </div>
    </div>
  )
}

export default Login
