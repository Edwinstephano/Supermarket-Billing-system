import { useState, useEffect } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { fetchBills, deleteBill } from '../../store/slices/billSlice'
import { useNavigate } from 'react-router-dom'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'

const BillManagement = () => {
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const { bills, loading } = useSelector((state) => state.bills)
  const [searchTerm, setSearchTerm] = useState('')

  useEffect(() => {
    dispatch(fetchBills())
  }, [dispatch])

  const handleSearch = (e) => {
    e.preventDefault()
    console.log('Searching for:', searchTerm)
    dispatch(fetchBills({ search: searchTerm }))
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this bill?')) return
    try {
      await dispatch(deleteBill(id))
    } catch (e) {
    }
  }

  const handleExportAllToPDF = () => {
    if (!bills || bills.length === 0) {
      window.alert('No bills to export.')
      return
    }

    const doc = new jsPDF()
    let startY = 20 // Initial Y position
    bills.forEach((bill, index) => {
      // Bill header
      doc.setFontSize(16)
      doc.text(`Bill #${bill.id || 'N/A'}`, 14, startY)

      doc.setFontSize(12)
      doc.text(`Customer: ${bill.customer_name || 'Unknown'}`, 14, startY + 8)
      doc.text(`Email: ${bill.customer_email || 'N/A'}`, 14, startY + 14)
      doc.text(
        `Date: ${bill.created_at ? new Date(bill.created_at).toLocaleString() : 'N/A'}`,
        14,
        startY + 20
      )
      doc.text(`Created By: ${bill.created_by_username || 'N/A'}`, 14, startY + 26)

      // Table data with improved price formatting
      const tableData = (bill.bill_items || []).map((item) => {
        const price = Number(item.price || 0).toFixed(2)
        const subtotal = (item.quantity || 0) * (item.price || 0)
        return [
          item.product_name || item.name || 'Item',
          item.quantity?.toString() || '0',
          `₹${price.endsWith('.00') ? price.slice(0, -3) : price}`, // Remove '.00' if whole number
          `₹${subtotal.toFixed(2).endsWith('.00') ? subtotal.toFixed(0) : subtotal.toFixed(2)}`,
        ]
      })

      // Add table using autoTable with optimized settings
      autoTable(doc, {
        startY: startY + 32,
        head: [['Item', 'Qty', 'Price', 'Subtotal']],
        body: tableData,
        theme: 'grid',
        headStyles: { 
          fillColor: [240, 240, 240], 
          textColor: [0, 0, 0], 
          halign: 'center',
          fontStyle: 'bold',
        },
        bodyStyles: { 
          fontSize: 10, 
          textColor: [0, 0, 0],
        },
        columnStyles: {
          0: { halign: 'left', cellWidth: 90 }, // Wider for item names
          1: { halign: 'center', cellWidth: 25 }, // Slightly wider for Qty
          2: { halign: 'right', cellWidth: 35 }, // Price
          3: { halign: 'right', cellWidth: 35 }, // Subtotal
        },
        styles: { 
          overflow: 'linebreak', 
          cellPadding: 3, // Increased padding for better spacing
        },
        margin: { left: 14, right: 14 },
        didDrawPage: (data) => {
          startY = data.cursor.y + 10
        },
      })

      // Total with improved formatting
      const finalY = doc.lastAutoTable.finalY || startY + 32
      const total = Number(bill.total_amount || 0)
      doc.setFontSize(12)
      doc.text(
        `Total: ₹${total.toFixed(2).endsWith('.00') ? total.toFixed(0) : total.toFixed(2)}`,
        14,
        finalY + 6
      )

      // Update startY for next bill
      startY = finalY + 16

      // Add page break if not the last bill and content is close to page bottom
      if (index < bills.length - 1 && startY > doc.internal.pageSize.height - 40) {
        doc.addPage()
        startY = 20
      }
    })

    doc.save('All_Bills.pdf')
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center h-32">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  // Client-side filtering for search
  const filteredBills = bills.filter((bill) =>
    bill.customer_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    bill.customer_email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    bill.id?.toString().includes(searchTerm)
  )

  return (
    <div className="space-y-6">
      <div className="bg-white shadow rounded-lg p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold text-gray-900">Bill Management</h2>
          <button
            type="button"
            onClick={handleExportAllToPDF}
            className="px-4 py-2 rounded-md text-white bg-gradient-to-r from-primary-500 to-secondary-500 hover:from-primary-600 hover:to-secondary-600 shadow"
          >
            Convert All to PDF
          </button>
        </div>

        {/* Search */}
        <form onSubmit={handleSearch} className="flex gap-4 mb-6">
          <input
            type="text"
            placeholder="Search bills..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="input-field flex-1"
          />
          <button type="submit" className="btn-primary">
            Search
          </button>
        </form>

        {/* Bills Table */}
        {!filteredBills || filteredBills.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-gray-500">No bills found.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="table-header">Bill ID</th>
                  <th className="table-header">Customer</th>
                  <th className="table-header">Total Amount</th>
                  <th className="table-header">Items</th>
                  <th className="table-header">Created</th>
                  <th className="table-header">Created By</th>
                  <th className="table-header">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredBills.map((bill) => (
                  <tr key={bill.id} className="hover:bg-gray-50">
                    <td className="table-cell">
                      <div className="text-sm font-medium text-gray-900">
                        #{bill.id}
                      </div>
                    </td>
                    <td className="table-cell">
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          {bill.customer_name}
                        </div>
                        <div className="text-sm text-gray-500">
                          {bill.customer_email}
                        </div>
                      </div>
                    </td>
                    <td className="table-cell">
                      <div className="text-sm font-medium text-gray-900">
                        ₹{bill.total_amount}
                      </div>
                    </td>
                    <td className="table-cell">
                      <div className="text-sm text-gray-900">
                        {bill.bill_items?.length || 0} items
                      </div>
                    </td>
                    <td className="table-cell">
                      <div className="text-sm text-gray-900">
                        {new Date(bill.created_at).toLocaleDateString()}
                      </div>
                    </td>
                    <td className="table-cell">
                      <div className="text-sm text-gray-900">
                        {bill.created_by_username || 'N/A'}
                      </div>
                    </td>
                    <td className="table-cell">
                      <div className="flex space-x-2">
                        <button
                          onClick={() => navigate(`/admin/bills/${bill.id}`)}
                          className="text-primary-600 hover:text-primary-900 text-sm font-medium"
                        >
                          View
                        </button>
                        <button
                          onClick={() => handleDelete(bill.id)}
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
        )}
      </div>
    </div>
  )
}

export default BillManagement