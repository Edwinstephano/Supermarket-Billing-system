import { useState, useEffect, useRef } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { Link } from 'react-router-dom'
import { fetchProducts, fetchProductCategories } from '../../store/slices/productSlice'
import { addToCart } from '../../store/slices/cartSlice'
import toast from 'react-hot-toast'

const ProductCatalog = () => {
  const dispatch = useDispatch()
  const { products, categories, loading, pagination } = useSelector((state) => state.products)
  const { items: cartItems } = useSelector((state) => state.cart)

  const [searchTerm, setSearchTerm] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('')
  const [page, setPage] = useState(1)
  const searchInputRef = useRef(null)

  // Debounce search input to avoid excessive API calls
  useEffect(() => {
    const id = setTimeout(() => {
      setDebouncedSearch(searchTerm.trim())
    }, 300)
    return () => clearTimeout(id)
  }, [searchTerm])

  // Fetch products whenever filters/page change
  useEffect(() => {
    dispatch(fetchProducts({ page, search: debouncedSearch, category: selectedCategory }))
  }, [dispatch, page, debouncedSearch, selectedCategory])

  // Fetch categories only once on mount
  useEffect(() => {
    dispatch(fetchProductCategories())
  }, [dispatch])

  useEffect(() => {
    // Reset to first page when search or category changes to avoid empty pages
    setPage((prev) => (prev !== 1 ? 1 : prev))
  }, [debouncedSearch, selectedCategory])

  const handleAddToCart = (product) => {
    if (product.stock_quantity <= 0) {
      toast.error('Product is out of stock')
      return
    }

    dispatch(addToCart({ product, quantity: 1 }))
    toast.success(`${product.name} added to cart`)
  }

  const getCartQuantity = (productId) => {
    const cartItem = cartItems.find(item => item.product.id === productId)
    return cartItem ? cartItem.quantity : 0
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold bg-gradient-to-r from-primary-600 to-secondary-600 bg-clip-text text-transparent">
          Product Catalog
        </h2>
        <Link
          to="/user/cart"
          className="bg-gradient-to-r from-primary-600 to-secondary-600 hover:from-primary-500 hover:to-secondary-400 text-white px-6 py-3 rounded-lg font-medium flex items-center space-x-2 shadow-lg hover:shadow-xl transition-all duration-200"
        >
          <span>🛒</span>
          <span>View Cart ({cartItems.length} items)</span>
        </Link>
      </div>

      {/* Filters */}
      <div className="bg-white/80 backdrop-blur-sm shadow-lg rounded-xl p-6 border border-primary-200">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <input
              type="text"
              placeholder="🔍 Search products..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              ref={searchInputRef}
              autoComplete="off"
              className="w-full px-4 py-3 border border-primary-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all duration-200 bg-white/50"
            />
          </div>
          <div className="w-full md:w-48">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full px-4 py-3 border border-primary-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all duration-200 bg-white/50"
            >
              <option value="">🏷️ All Categories</option>
              {categories.map((category) => (
                <option key={category.value} value={category.value}>
                  {category.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Loading indicator keeps filters mounted to preserve input focus */}
        {loading && (
          <div className="flex justify-center items-center py-4">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
          </div>
        )}
      </div>

      {/* Products Grid */}
      {products.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-500 text-lg">No products found.</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {products.map((product) => (
              <div
                key={product.id}
                className="bg-white/80 backdrop-blur-sm shadow-lg rounded-xl overflow-hidden border border-primary-200 hover:shadow-xl transition-all duration-300 hover:scale-105 min-h-[400px] flex flex-col"
              >
                <div
                  className="relative overflow-hidden flex items-center justify-center"
                  style={{ height: '220px', background: '#f3f4f6' }}
                >
                  {product.image || product.image_url ? (
                    <img
                      src={product.image_url || product.image}
                      alt={product.name}
                      className="w-full h-full object-cover rounded-t-xl"
                      style={{ maxHeight: '192px', maxWidth: '100%', padding: '8px', background: '#f3f4f6' }}
                      onError={e => {
                        e.target.onerror = null
                        e.target.src = 'https://dummyimage.com/192x192/cccccc/888888.png&text=No+Image'
                      }}
                    />
                  ) : (
                    <img
                      src="https://dummyimage.com/192x192/cccccc/888888.png&text=No+Image"
                      alt="No product"
                      className="w-24 h-24 object-contain mx-auto"
                      style={{ margin: 'auto' }}
                    />
                  )}
                  <div className="absolute top-2 right-2">
                    <span
                      className={`text-xs px-2 py-1 rounded-full font-medium ${
                        product.stock_quantity > 0
                          ? 'bg-gradient-to-r from-accent-100 to-accent-200 text-accent-800'
                          : 'bg-gradient-to-r from-red-100 to-red-200 text-red-800'
                      }`}
                    >
                      {product.stock_quantity > 0 ? '✅ In Stock' : '❌ Out of Stock'}
                    </span>
                  </div>
                </div>
                <div className="p-5">
                  <h3 className="text-lg font-bold text-gray-900 mb-2 line-clamp-1 min-h-[32px]">
                    {product.name}
                  </h3>
                  <p className="text-sm text-primary-600 font-medium mb-2 capitalize">
                    🏷️ {product.category}
                  </p>
                  {product.description && (
                    <p className="text-sm text-gray-500 mb-3 line-clamp-2 min-h-[40px]">
                      {product.description}
                    </p>
                  )}
                  <div className="flex justify-between items-center mb-4">
                    <span className="text-2xl font-bold bg-gradient-to-r from-primary-600 to-secondary-600 bg-clip-text text-transparent">
                      ₹{product.price}
                    </span>
                    <span className="text-sm text-gray-500">📦 {product.stock_quantity} left</span>
                  </div>
                  <button
                    onClick={() => handleAddToCart(product)}
                    disabled={product.stock_quantity <= 0}
                    className={`w-full py-3 px-4 rounded-lg font-medium text-sm transition-all duration-200 ${
                      product.stock_quantity > 0
                        ? 'bg-gradient-to-r from-primary-500 to-secondary-500 hover:from-primary-600 hover:to-secondary-600 text-white shadow-lg hover:shadow-xl font-bold'
                        : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    }`}
                  >
                    {getCartQuantity(product.id) > 0 ? (
                      <span>🛒 In Cart ({getCartQuantity(product.id)})</span>
                    ) : (
                      '🛒 Add to Cart'
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination Controls */}
          <div className="flex justify-center items-center gap-4 mt-8">
            <button
              onClick={() => setPage(page - 1)}
              disabled={!pagination.previous || page === 1}
              className="px-4 py-2 rounded bg-primary-500 text-white disabled:bg-gray-300 disabled:text-gray-500"
            >
              Previous
            </button>
            <span className="font-medium">Page {page}</span>
            <button
              onClick={() => setPage(page + 1)}
              disabled={!pagination.next}
              className="px-4 py-2 rounded bg-primary-500 text-white disabled:bg-gray-300 disabled:text-gray-500"
            >
              Next
            </button>
          </div>
        </>
      )}
    </div>
  )
}

export default ProductCatalog
