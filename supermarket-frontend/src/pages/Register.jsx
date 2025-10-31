import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { register, clearError } from '../store/slices/authSlice'

const Register = () => {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { loading, error } = useSelector((state) => state.auth)

  const [formData, setFormData] = useState({
    username: '',
    email: '',
    first_name: '',
    last_name: '',
    phone: '',
    address: '',
    password: '',
    password_confirm: '',
  })

  const [localErrors, setLocalErrors] = useState({})

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
    if (error) {
      dispatch(clearError())
    }
    if (Object.keys(localErrors).length > 0) {
      setLocalErrors({})
    }
  }

  const validateForm = () => {
    let errors = {}

    if (!formData.username.trim() || formData.username.length < 3) {
      errors.username = 'Username must be at least 3 characters long'
    }

    if (!formData.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errors.email = 'Enter a valid email address'
    }

    if (formData.first_name && !/^[A-Za-z]+$/.test(formData.first_name)) {
      errors.first_name = 'First name should contain only letters'
    }

    if (formData.last_name && !/^[A-Za-z]+$/.test(formData.last_name)) {
      errors.last_name = 'Last name should contain only letters'
    }

    if (!formData.phone.trim() || !/^\d{10}$/.test(formData.phone)) {
      errors.phone = 'Enter a valid 10-digit phone number'
    }

    if (!formData.address.trim() || formData.address.length < 5) {
      errors.address = 'Address must be at least 5 characters long'
    }

    if (!formData.password.trim() || formData.password.length < 6 || !/\d/.test(formData.password)) {
      errors.password = 'Password must be at least 6 characters long and include a number'
    }

    if (formData.password !== formData.password_confirm) {
      errors.password_confirm = 'Passwords do not match'
    }

    return errors
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    const errors = validateForm()
    if (Object.keys(errors).length > 0) {
      setLocalErrors(errors)
      return
    }

    const result = await dispatch(register(formData))
    if (result.type === 'auth/register/fulfilled') {
      navigate('/')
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
            <b>Create your account</b>
          </p>
        </div>

        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div className="space-y-4">
            {/* Username */}
            <div>
              <input
                id="username"
                name="username"
                type="text"
                required
                className="appearance-none relative block w-full px-4 py-3 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 sm:text-sm"
                placeholder="Username"
                value={formData.username}
                onChange={handleChange}
              />
              {localErrors.username && <p className="text-red-600 text-sm">{localErrors.username}</p>}
            </div>

            {/* Email */}
            <div>
              <input
                id="email"
                name="email"
                type="email"
                required
                className="appearance-none relative block w-full px-4 py-3 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 sm:text-sm"
                placeholder="Email"
                value={formData.email}
                onChange={handleChange}
              />
              {localErrors.email && <p className="text-red-600 text-sm">{localErrors.email}</p>}
            </div>

            {/* Names */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <input
                  id="first_name"
                  name="first_name"
                  type="text"
                  className="appearance-none relative block w-full px-4 py-3 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 sm:text-sm"
                  placeholder="First Name"
                  value={formData.first_name}
                  onChange={handleChange}
                />
                {localErrors.first_name && <p className="text-red-600 text-sm">{localErrors.first_name}</p>}
              </div>
              <div>
                <input
                  id="last_name"
                  name="last_name"
                  type="text"
                  className="appearance-none relative block w-full px-4 py-3 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 sm:text-sm"
                  placeholder="Last Name"
                  value={formData.last_name}
                  onChange={handleChange}
                />
                {localErrors.last_name && <p className="text-red-600 text-sm">{localErrors.last_name}</p>}
              </div>
            </div>

            {/* Phone */}
            <input
  id="phone"
  name="phone"
  type="tel"
  maxLength={10}  // 👈 restrict input to max 10 digits
  pattern="[6-9]{1}[0-9]{9}" // 👈 HTML pattern for Indian numbers
  className="appearance-none relative block w-full px-4 py-3 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 sm:text-sm"
  placeholder="Phone Number"
  value={formData.phone}
  onChange={(e) => {
    // only allow digits
    const val = e.target.value.replace(/\D/g, "")
    setFormData({ ...formData, phone: val })
  }}
/>
{localErrors.phone && <p className="text-red-600 text-sm">{localErrors.phone}</p>}

            {/* Address */}
            <div>
              <textarea
                id="address"
                name="address"
                rows={3}
                className="appearance-none relative block w-full px-4 py-3 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 sm:text-sm"
                placeholder="Address"
                value={formData.address}
                onChange={handleChange}
              />
              {localErrors.address && <p className="text-red-600 text-sm">{localErrors.address}</p>}
            </div>

            {/* Password */}
            <div>
              <input
                id="password"
                name="password"
                type="password"
                required
                className="appearance-none relative block w-full px-4 py-3 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 sm:text-sm"
                placeholder="Password"
                value={formData.password}
                onChange={handleChange}
              />
              {localErrors.password && <p className="text-red-600 text-sm">{localErrors.password}</p>}
            </div>

            {/* Confirm Password */}
            <div>
              <input
                id="password_confirm"
                name="password_confirm"
                type="password"
                required
                className="appearance-none relative block w-full px-4 py-3 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 sm:text-sm"
                placeholder="Confirm Password"
                value={formData.password_confirm}
                onChange={handleChange}
              />
              {localErrors.password_confirm && <p className="text-red-600 text-sm">{localErrors.password_confirm}</p>}
            </div>
          </div>

          {/* Backend error */}
          {error && (
            <div className="text-red-600 text-sm text-center bg-red-50 border border-red-200 rounded-md p-2">
              {typeof error === 'object' ? (
                <ul className="list-disc pl-5 text-left">
                  {Object.entries(error).map(([field, messages]) =>
                    Array.isArray(messages)
                      ? messages.map((msg, i) => (
                          <li key={field + i}><b>{field}:</b> {msg}</li>
                        ))
                      : <li key={field}><b>{field}:</b> {messages}</li>
                  )}
                </ul>
              ) : (
                error
              )}
            </div>
          )}

          <div>
            <button
              type="submit"
              disabled={loading}
              className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-lg text-white bg-gradient-to-r from-primary-600 to-secondary-600 hover:from-primary-500 hover:to-secondary-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl transition-all duration-200"
            >
              {loading ? 'Creating account...' : 'Create account'}
            </button>
          </div>

          <div className="text-center">
            <span className="text-sm text-gray-600">
              Already have an account?{' '}
              <Link
                to="/login"
                className="font-medium text-primary-600 hover:text-primary-500"
              >
                Sign in
              </Link>
            </span>
          </div>
        </form>
      </div>
    </div>
  )
}

export default Register
