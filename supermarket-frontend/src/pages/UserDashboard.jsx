import { Routes, Route, NavLink } from 'react-router-dom'
import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { fetchProducts, fetchProductCategories } from '../store/slices/productSlice'
import ProductCatalog from '../components/user/ProductCatalog'
import ShoppingCart from '../components/user/ShoppingCart'
import OrderHistory from '../components/user/OrderHistory'

const UserDashboard = () => {
  const dispatch = useDispatch()
  const { itemCount } = useSelector((state) => state.cart)

  useEffect(() => {
    dispatch(fetchProducts())
    dispatch(fetchProductCategories())
  }, [dispatch])

  const navigation = [
    { name: 'Products', href: '/user', icon: '🛍️' },
    { name: 'Cart', href: '/user/cart', icon: '🛒', badge: itemCount },
    { name: 'Orders', href: '/user/orders', icon: '📋' },
  ]

  return (
    <div className="space-y-6">
      <div className="bg-white/80 backdrop-blur-sm shadow-lg rounded-xl p-6 border border-primary-200">
        <h1 className="text-xl font-bold bg-gradient-to-r from-primary-600 to-secondary-600 bg-clip-text text-transparent">
          Welcome to Our Store
        </h1>
        <p className="text-gray-600 mt-2">Browse products and place your orders</p>
      </div>

      {/* Navigation */}
      <div className="bg-white/80 backdrop-blur-sm shadow-lg rounded-xl p-4 border border-primary-200">
        <nav className="flex space-x-1">
          {navigation.map((item) => (
            <NavLink
              key={item.name}
              to={item.name === 'Products' ? '/user' : item.href}
              end={item.name === 'Products'}
              className={({ isActive }) =>
                `flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-gradient-to-r from-primary-500 to-secondary-500 text-white shadow-md'
                    : 'text-gray-600 hover:bg-gradient-to-r hover:from-primary-50 hover:to-secondary-50 hover:text-primary-700'
                }`
              }
            >
              <span className="text-lg">{item.icon}</span>
              <span>{item.name}</span>
              {item.badge && item.badge > 0 && (
                <span className="bg-accent-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                  {item.badge}
                </span>
              )}
            </NavLink>
          ))}
        </nav>
      </div>

      <Routes>
        <Route index element={<ProductCatalog />} />
        <Route path="cart" element={<ShoppingCart />} />
        <Route path="orders" element={<OrderHistory />} />
      </Routes>
    </div>
  )
}

export default UserDashboard


