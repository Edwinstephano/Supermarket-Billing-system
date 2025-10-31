import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import { useSelector, useDispatch } from 'react-redux'
import { logout } from '../store/slices/authSlice'
import logo from '../assets/logo.png'

const Layout = () => {
  const dispatch = useDispatch()
  const { user } = useSelector((state) => state.auth)
  const { itemCount } = useSelector((state) => state.cart)

  const [showConfirm, setShowConfirm] = useState(false)

  const handleLogout = () => {
    setShowConfirm(true) // open confirmation modal
  }

  const confirmLogout = () => {
    dispatch(logout())
    setShowConfirm(false)
  }

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-primary-50 to-secondary-50">
      {/* Navigation */}
      <nav className="bg-white/80 backdrop-blur-md shadow-lg border-b border-primary-200">
        <div className="max-w-screen-xl mx-auto px-2 sm:px-4 lg:px-8">
          <div className="flex justify-between h-16">
            {/* Left section - Logo + Title */}
            <div className="flex items-center space-x-1">
              <img src={logo} alt="Logo" className="w-12 h-20 object-contain" />
              <h1 className="text-3xl font-bold bg-gradient-to-r from-slate-700 to-slate-700 bg-clip-text text-transparent">
                Luxora Mart
              </h1>
            </div>

            {/* Right section - User info + Logout */}
            <div className="flex items-center space-x-4">
              {/* Avatar + Welcome */}
              <div className="flex items-center space-x-2">
                <span className="w-8 h-8 rounded-full bg-slate-700 text-white flex items-center justify-center font-bold">
                  {user?.username?.charAt(0).toUpperCase()}
                </span>
                <span className="text-gray-700 font-medium">Welcome, {user?.username}</span>
              </div>

              {/* Logout button */}
              <button
                onClick={handleLogout}
                className="flex items-center text-red-600 text-lg font-bold px-3 py-1 bg-red-100 rounded-md hover:bg-red-50 transition"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-screen-xl w-full mx-auto py-8 px-2 sm:px-4 lg:px-8">
        <Outlet />
      </main>

      {/* Confirmation Modal */}
      {showConfirm && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/50 z-50">
          <div className="bg-white rounded-lg shadow-xl p-6 w-80 text-center">
            <h2 className="text-lg font-semibold text-gray-800">
              Are you sure you want to logout?
            </h2>
            <div className="mt-6 flex justify-center gap-4">
              <button
                onClick={() => setShowConfirm(false)}
                className="px-4 py-2 rounded-md bg-gray-200 text-gray-700 hover:bg-gray-300 transition"
              >
                Cancel
              </button>
              <button
                onClick={confirmLogout}
                className="px-4 py-2 rounded-md bg-red-600 text-white hover:bg-red-700 transition"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Layout
