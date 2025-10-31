import { useState, useEffect } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { Routes, Route, Link } from 'react-router-dom'
import {
  fetchProducts,
  fetchProductCategories,
  createProduct,
  updateProduct,
  deleteProduct,
} from '../../store/slices/productSlice'
import { fetchDashboardStats } from '../../store/slices/billSlice'
import ProductList from './ProductList'
import ProductForm from './ProductForm'

const ProductManagement = () => {
  const dispatch = useDispatch()
  const { products, categories, loading, pagination } = useSelector((state) => state.products)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('')
  const [page, setPage] = useState(1)

  useEffect(() => {
    dispatch(fetchProducts({ page, search: searchTerm, category: selectedCategory }))
    dispatch(fetchProductCategories())
  }, [dispatch, page, searchTerm, selectedCategory])

  const handleSearch = (e) => {
    e.preventDefault()
    setPage(1)
    dispatch(fetchProducts({
      page: 1,
      search: searchTerm,
      category: selectedCategory,
    }))
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return
    try {
      await dispatch(deleteProduct(id))
      // Optionally refresh current list
      dispatch(fetchProducts({ page, search: searchTerm, category: selectedCategory }))
      // Refresh dashboard stats so Total Products updates immediately
      dispatch(fetchDashboardStats())
    } catch (e) {
      // handled by slice/toasts
    }
  }

  return (
  <div className="space-y-6">
      <div className="bg-white shadow rounded-lg p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold text-gray-900">Product Management</h2>
          <Link
            to="/admin/products/new"
            className="btn-primary"
          >
            Add New Product
          </Link>
        </div>

        {/* Search and Filter */}
        <form onSubmit={handleSearch} className="flex gap-4 mb-6">
          <input
            type="text"
            placeholder="Search products..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="input-field flex-1"
          />
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="input-field w-48"
          >
            <option value="">All Categories</option>
            {categories.map((category) => (
              <option key={category.value} value={category.value}>
                {category.label}
              </option>
            ))}
          </select>
          <button type="submit" className="btn-primary">
            Search
          </button>
        </form>

        <Routes>
          <Route index element={<>
            <ProductList products={products} loading={loading} onDelete={handleDelete} />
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
          </>} />
          <Route path="new" element={<ProductForm />} />
          <Route path="edit/:id" element={<ProductForm />} />
        </Routes>
      </div>
    </div>
  )
}

export default ProductManagement


