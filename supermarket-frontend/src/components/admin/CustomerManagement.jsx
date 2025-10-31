import { useState, useEffect } from 'react'
import { Routes, Route, Link } from 'react-router-dom'
import { useSelector, useDispatch } from 'react-redux'
import { fetchUsers, deleteUser } from '../../store/slices/userSlice'
import { fetchDashboardStats } from '../../store/slices/billSlice'
import CustomerList from './CustomerList'
import CustomerForm from './CustomerForm'

const CustomerManagement = () => {
  const dispatch = useDispatch()
  const { users, loading } = useSelector((state) => state.users)
  const [searchTerm, setSearchTerm] = useState('')


  useEffect(() => {
    dispatch(fetchUsers())
  }, [dispatch])

  const handleSearch = async (e) => {
    e.preventDefault()
    dispatch(fetchUsers({ search: searchTerm }))
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this customer?')) return
    try {
      await dispatch(deleteUser(id)).unwrap?.() ?? dispatch(deleteUser(id))
      // Optionally refresh list with current search
      dispatch(fetchUsers({ search: searchTerm }))
      // Refresh dashboard stats so Total Customers updates immediately
      dispatch(fetchDashboardStats())
    } catch (e) {
      // handled via toasts in slice
    }
  }

  return (
    <div className="space-y-6">
      <div className="bg-white shadow rounded-lg p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold text-gray-900">Customer Management</h2>
        </div>

        {/* Search */}
        <form onSubmit={handleSearch} className="flex gap-4 mb-6">
          <input
            type="text"
            placeholder="Search customers..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="input-field flex-1"
          />
          <button type="submit" className="btn-primary">
            Search
          </button>
        </form>

        <Routes>
          <Route index element={<CustomerList customers={users} loading={loading} onDelete={handleDelete} />} />
          <Route path="new" element={<CustomerForm />} />
          <Route path="edit/:id" element={<CustomerForm />} />
        </Routes>
      </div>
    </div>
  )
}

export default CustomerManagement


