import { Link } from 'react-router-dom'

const ProductList = ({ products, loading, onDelete }) => {
  if (loading) {
    return (
      <div className="flex justify-center items-center h-32">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  if (!products || products.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500">No products found.</p>
      </div>
    )
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="table-header">Product</th>
            <th className="table-header">Category</th>
            <th className="table-header">Price</th>
            <th className="table-header">Stock</th>
            <th className="table-header">Status</th>
            <th className="table-header">Actions</th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {products.map((product) => (
            <tr key={product.id} className="hover:bg-gray-50">
              <td className="table-cell">
                <div className="flex items-center">
                  {(product.image || product.image_url) && (
                    <img
                      className="h-10 w-10 rounded-full object-cover mr-3"
                      src={product.image_url || product.image}
                      alt={product.name}
                    />
                  )}
                  <div>
                    <div className="text-sm font-medium text-gray-900">
                      {product.name}
                    </div>
                    {product.description && (
                      <div className="text-sm text-gray-500 truncate max-w-xs">
                        {product.description}
                      </div>
                    )}
                  </div>
                </div>
              </td>
              <td className="table-cell">
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                  {product.category}
                </span>
              </td>
              <td className="table-cell">
                <span className="text-sm font-medium text-gray-900">
                  ₹{product.price}
                </span>
              </td>
              <td className="table-cell">
                <span className={`text-sm font-medium ${
                  product.stock_quantity < 10 ? 'text-red-600' : 'text-gray-900'
                }`}>
                  {product.stock_quantity}
                </span>
              </td>
              <td className="table-cell">
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                  product.is_in_stock
                    ? 'bg-green-100 text-green-800'
                    : 'bg-red-100 text-red-800'
                }`}>
                  {product.is_in_stock ? 'In Stock' : 'Out of Stock'}
                </span>
              </td>
              <td className="table-cell">
                <div className="flex space-x-2">
                  <Link
                    to={`/admin/products/edit/${product.id}`}
                    className="text-primary-600 hover:text-primary-900 text-sm font-medium"
                  >
                    Edit
                  </Link>
                  <button
                    onClick={() => onDelete(product.id)}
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

export default ProductList

