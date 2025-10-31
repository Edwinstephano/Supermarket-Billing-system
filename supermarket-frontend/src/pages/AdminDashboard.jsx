import { Routes, Route, NavLink } from 'react-router-dom'
import { useEffect } from 'react'
import { useDispatch } from 'react-redux'
import { fetchDashboardStats, fetchRecentActivity } from '../store/slices/billSlice'

// Admin Components
import AdminOverview from '../components/admin/AdminOverview'
import ProductManagement from '../components/admin/ProductManagement'
import CustomerManagement from '../components/admin/CustomerManagement'
import BillManagement from '../components/admin/BillManagement'
import BillDetail from '../components/admin/BillDetail'

const AdminDashboard = () => {
  const dispatch = useDispatch()

  useEffect(() => {
    dispatch(fetchDashboardStats())
    dispatch(fetchRecentActivity())
  }, [dispatch])

  // Active link style helper
  const getLinkClasses = (isActive) =>
    `flex items-center p-4 border rounded-lg transition-colors ${
      isActive ? 'bg-gray-100 border-gray-400' : 'border-gray-200 hover:bg-gray-50'
    }`

  return (
    <div className="space-y-6">
      <div className="bg-white shadow rounded-lg p-6 mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard For Supermarket Billing System</h1>
        <p className="text-gray-600 mb-6">Manage your supermarket operations</p>

        {/* Quick Actions */}
        <div className="bg-white shadow rounded-lg p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Quick Actions</h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Main Dashboard */}
            <NavLink to="/admin" end className={({ isActive }) => getLinkClasses(isActive)}>
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-yellow-100 rounded-full flex items-center justify-center">
                  <span className="text-yellow-600 text-lg">🏠</span>
                </div>
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-900">Main Dashboard</p>
                <p className="text-sm text-gray-500">Go to main admin dashboard</p>
              </div>
            </NavLink>

            {/* Manage Products */}
            <NavLink to="/admin/products" className={({ isActive }) => getLinkClasses(isActive)}>
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                  <span className="text-green-600 text-lg">📦</span>
                </div>
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-900">Manage Products</p>
                <p className="text-sm text-gray-500">Add, edit, or remove products</p>
              </div>
            </NavLink>

            {/* Manage Customers */}
            <NavLink to="/admin/customers" className={({ isActive }) => getLinkClasses(isActive)}>
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                  <span className="text-blue-600 text-lg">👥</span>
                </div>
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-900">Manage Customers</p>
                <p className="text-sm text-gray-500">View and manage customer data</p>
              </div>
            </NavLink>

            {/* View Bills */}
            <NavLink to="/admin/bills" className={({ isActive }) => getLinkClasses(isActive)}>
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                  <span className="text-purple-600 text-lg">🧾</span>
                </div>
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-900">View Bills</p>
                <p className="text-sm text-gray-500">Check transaction history</p>
              </div>
            </NavLink>
          </div>
        </div>
      </div>

      {/* Routes */}
      <Routes>
        <Route index element={<AdminOverview />} />
        <Route path="products/*" element={<ProductManagement />} />
        <Route path="customers/*" element={<CustomerManagement />} />
        <Route path="bills" element={<BillManagement />} />
        <Route path="bills/:id" element={<BillDetail />} />
      </Routes>
    </div>
  )
}

export default AdminDashboard
