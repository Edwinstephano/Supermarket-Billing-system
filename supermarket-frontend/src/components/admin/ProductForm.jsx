import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useSelector, useDispatch } from 'react-redux'
import {
  fetchProduct,
  fetchProductCategories,
  createProduct,
  updateProduct,
  clearCurrentProduct,
} from '../../store/slices/productSlice'
import { fetchDashboardStats } from '../../store/slices/billSlice'

const ProductForm = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const { currentProduct, categories, loading } = useSelector((state) => state.products)

  const [formData, setFormData] = useState({
    name: '',
    category: '',
    price: '',
    stock_quantity: '',
    description: '',
    image: null,
  })

  const [imagePreview, setImagePreview] = useState(null)

  useEffect(() => {
    dispatch(fetchProductCategories())
    
    if (id) {
      dispatch(fetchProduct(id))
    } else {
      dispatch(clearCurrentProduct())
    }
  }, [dispatch, id])

  useEffect(() => {
    if (currentProduct) {
      setFormData({
        name: currentProduct.name || '',
        category: currentProduct.category || '',
        price: currentProduct.price || '',
        stock_quantity: currentProduct.stock_quantity || '',
        description: currentProduct.description || '',
        image: null,
      })
      if (currentProduct.image || currentProduct.image_url) {
        setImagePreview(currentProduct.image_url || currentProduct.image)
      }
    }
  }, [currentProduct])

  const handleChange = (e) => {
    const { name, value, files } = e.target
    if (name === 'image' && files[0]) {
      setFormData({
        ...formData,
        [name]: files[0],
      })
      setImagePreview(URL.createObjectURL(files[0]))
    } else {
      setFormData({
        ...formData,
        [name]: value,
      })
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    // Create FormData for file uploads
    const submitData = new FormData()
    
    // Add all form fields
    submitData.append('name', formData.name)
    submitData.append('category', formData.category)
    submitData.append('price', formData.price)
    submitData.append('stock_quantity', formData.stock_quantity)
    submitData.append('description', formData.description)
    
    if (formData.image) {
      submitData.append('image', formData.image)
    }

    try {
      if (id) {
        await dispatch(updateProduct({ id, productData: submitData }))
      } else {
        await dispatch(createProduct(submitData))
      }
      // Refresh dashboard stats so Total Products updates immediately
      dispatch(fetchDashboardStats())
      navigate('/admin/products')
    } catch (error) {
      console.error('Error saving product:', error)
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center h-32">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-white shadow rounded-lg p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-6">
          {id ? 'Edit Product' : 'Add New Product'}
        </h3>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-700">
              Product Name *
            </label>
            <input
              type="text"
              id="name"
              name="name"
              required
              value={formData.name}
              onChange={handleChange}
              className="input-field mt-1"
              placeholder="Enter product name"
            />
          </div>

          <div>
            <label htmlFor="category" className="block text-sm font-medium text-gray-700">
              Category *
            </label>
            <select
              id="category"
              name="category"
              required
              value={formData.category}
              onChange={handleChange}
              className="input-field mt-1"
            >
              <option value="">Select a category</option>
              {categories.map((category) => (
                <option key={category.value} value={category.value}>
                  {category.label}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="price" className="block text-sm font-medium text-gray-700">
                Price *
              </label>
              <input
                type="number"
                id="price"
                name="price"
                required
                min="0"
                step="1.00"
                value={formData.price}
                onChange={handleChange}
                className="input-field mt-1"
                placeholder="0.00"
              />
            </div>

            <div>
              <label htmlFor="stock_quantity" className="block text-sm font-medium text-gray-700">
                Stock Quantity *
              </label>
              <input
                type="number"
                id="stock_quantity"
                name="stock_quantity"
                required
                min="0"
                value={formData.stock_quantity}
                onChange={handleChange}
                className="input-field mt-1"
                placeholder="0"
              />
            </div>
          </div>

          <div>
            <label htmlFor="description" className="block text-sm font-medium text-gray-700">
              Description
            </label>
            <textarea
              id="description"
              name="description"
              rows={3}
              value={formData.description}
              onChange={handleChange}
              className="input-field mt-1"
              placeholder="Enter product description"
            />
          </div>

          <div>
            <label htmlFor="image" className="block text-sm font-medium text-gray-700">
              Product Image
            </label>
            <input
              type="file"
              id="image"
              name="image"
              accept="image/*"
              onChange={handleChange}
              className="input-field mt-1"
            />
            {imagePreview && (
              <div className="mt-2">
                <img
                  src={imagePreview}
                  alt="Preview"
                  className="h-32 w-32 object-cover rounded-lg"
                />
              </div>
            )}
          </div>

          <div className="flex justify-end space-x-3">
            <button
              type="button"
              onClick={() => navigate('/admin/products')}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-primary"
            >
              {id ? 'Update Product' : 'Create Product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default ProductForm

