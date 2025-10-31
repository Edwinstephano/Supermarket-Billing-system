import { useSelector, useDispatch } from 'react-redux'
import { useEffect } from 'react'
import { fetchDashboardStats, fetchRecentActivity } from '../../store/slices/billSlice'
import { Link } from 'react-router-dom'

const AdminOverview = () => {
  const dispatch = useDispatch()
  const { dashboardStats, recentActivity, loading } = useSelector((state) => state.bills)

  useEffect(() => {
    if (!dashboardStats) {
      dispatch(fetchDashboardStats())
    }
    if (!recentActivity) {
      dispatch(fetchRecentActivity())
    }
  }, [dispatch, dashboardStats, recentActivity])

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }
    
  const stats = [
    {
      name: 'Total Customers',
      value: dashboardStats?.total_customers || 0,
      icon: '👥',
      color: 'bg-blue-500',
    },
    {
      name: 'Total Products',
      value: dashboardStats?.total_products || 0,
      icon: '📦',
      color: 'bg-green-500',
    },
    {
      name: 'Total Bills',
      value: dashboardStats?.total_bills || 0,
      icon: '🧾',
      color: 'bg-purple-500',
    },  
    {
      name: 'Total Revenue',
      value: `₹${dashboardStats?.total_revenue?.toFixed(2) || '0.00'}`,
      icon: '💰',
      color: 'bg-yellow-500',
    },
    {
      name: "Today's Bills",
      value: dashboardStats?.today_bills || 0,
      icon: '📅',
      color: 'bg-indigo-500',
    },
    {
      name: "Today's Revenue",
      value: `₹${dashboardStats?.today_revenue?.toFixed(2) || '0.00'}`,
      icon: '💵',
      color: 'bg-pink-500',           
    },
  ]
      
  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {stats.map((stat) => (
          <div key={stat.name} className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className={`w-8 h-8 ${stat.color} rounded-full flex items-center justify-center text-white text-lg`}>
                    {stat.icon}
                  </div>
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">
                      {stat.name}
                    </dt>
                    <dd className="text-lg font-medium text-gray-900">
                      {stat.value}
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
        
      {/* Recent Activity */}
      {recentActivity && (
        <div className="bg-white shadow rounded-lg p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Recent Activity</h3>
          <div className="space-y-4">
            {recentActivity.recent_bills?.slice(0, 5).map((bill) => (
              <div key={bill.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <p className="text-sm font-medium text-gray-900">
                    Bill #{bill.id} - {bill.customer_name}
                  </p>
                  <p className="text-sm text-gray-500">
                    {new Date(bill.created_at).toLocaleDateString()}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-gray-900">
                    ₹{bill.total_amount}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Low Stock Alert */}
      {dashboardStats?.low_stock_products > 0 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <span className="text-yellow-400 text-lg">⚠️</span>
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-yellow-800">
                Low Stock Alert
              </h3>
              <p className="text-sm text-yellow-700 mb-1">
                {dashboardStats.low_stock_products} products are running low on stock.
              </p>
              {Array.isArray(dashboardStats.low_stock_product_names) && dashboardStats.low_stock_product_names.length > 0 && (
                <ul className="list-disc pl-5 text-yellow-800 text-sm">
                  {dashboardStats.low_stock_product_names.map((name) => (
                    <li key={name}>{name}</li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default AdminOverview


