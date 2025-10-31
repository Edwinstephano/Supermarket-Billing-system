import { Link } from 'react-router-dom'

const CustomerList = ({ customers, loading, onDelete }) => {
  if (loading) {
    return (
      <div className="flex justify-center items-center h-32">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  if (!customers || customers.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500">No customers found.</p>
      </div>
    )
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="table-header">Name</th>
            <th className="table-header">Email</th>
            <th className="table-header">Phone</th>
            <th className="table-header">Address</th>
            <th className="table-header">Created</th>
            <th className="table-header">Actions</th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {customers.map((customer) => (
            <tr key={customer.id} className="hover:bg-gray-50">
              <td className="table-cell">
                <div className="text-sm font-medium text-gray-900">
                  {customer.name}
                </div>
              </td>
              <td className="table-cell">
                <div className="text-sm text-gray-900">
                  {customer.email}
                </div>
              </td>
              <td className="table-cell">
                <div className="text-sm text-gray-900">
                  {customer.phone}
                </div>
              </td>
              <td className="table-cell">
                <div className="text-sm text-gray-900 max-w-xs truncate">
                  {customer.address}
                </div>
              </td>
              <td className="table-cell">
                <div className="text-sm text-gray-900">
                  {new Date(customer.created_at).toLocaleDateString()}
                </div>
              </td>
              <td className="table-cell">
                <div className="flex space-x-2">
                  {/* <Link
                    to={`/admin/customers/edit/${customer.id}`}
                    className="text-primary-600 hover:text-primary-900 text-sm font-medium"
                  >
                    Edit
                  </Link> */}
                  <button
                    onClick={() => onDelete(customer.id || customer.pk || customer.username)}
                    className="text-red-600 hover:text-red-900 text-sm font-medium"
                  >
                    Delete
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default CustomerList


