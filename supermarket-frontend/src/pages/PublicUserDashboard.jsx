import { NavLink, useNavigate } from 'react-router-dom'
import PublicProductCatalog from '../components/user/PublicProductCatalog'

const PublicUserDashboard = () => {
  const navigate = useNavigate()

  const requireLogin = (e) => {
    e?.preventDefault?.()
    alert('Please sign in before proceeding')
    navigate('/login')
  }

  const navigation = [
    { name: 'Products', href: '.', icon: '🛍️' },
    { name: 'Cart', href: '#', icon: '🛒', onClick: requireLogin },
    { name: 'Orders', href: '#', icon: '📋', onClick: requireLogin },
  ]

  return (
    <div className="space-y-6">
     

      {/* Navigation */}
      <div className="bg-white/80 backdrop-blur-sm shadow-lg rounded-xl p-4 border border-primary-200">
        <nav className="flex space-x-1">
          {navigation.map((item) => (
            item.onClick ? (
              <a
                key={item.name}
                href={item.href}
                onClick={item.onClick}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 text-gray-600 hover:bg-gradient-to-r hover:from-primary-50 hover:to-secondary-50 hover:text-primary-700`}
              >
                <span className="text-lg">{item.icon}</span>
                <span>{item.name}</span>
              </a>
            ) : (
              <NavLink
                key={item.name}
                to={item.href}
                end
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
              </NavLink>
            )
          ))}
        </nav>
      </div>

      {/* Public Product Catalog */}
      <PublicProductCatalog />
    </div>
  )
}

export default PublicUserDashboard
