
import { useEffect } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { fetchBills } from '../../store/slices/billSlice'
import { FaReceipt, FaCalendarAlt, FaBoxOpen, FaRupeeSign, FaCheckCircle } from 'react-icons/fa'

const OrderHistory = () => {
  const dispatch = useDispatch()
  const { bills, loading } = useSelector((state) => state.bills)

  useEffect(() => {
    dispatch(fetchBills())
  }, [dispatch])

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  if (!bills || bills.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="text-6xl mb-4">📋</div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">No orders yet</h2>
        <p className="text-gray-600 mb-6">Your order history will appear here.</p>
      </div>
    )
  }

  return (
      <div className="space-y-8">
        <div className="flex items-center gap-3 mb-2">
          <FaReceipt className="text-3xl text-primary-600" />
          <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight">Order History</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {(bills || []).filter(Boolean).map((bill, idx) => {
            const hasItems = bill.bill_items && bill.bill_items.length > 0;
            let subtotal = 0, gst = 0, total = 0;
            if (hasItems) {
              subtotal = bill.bill_items.reduce((sum, item) => sum + (parseFloat(item.subtotal) || 0), 0);
              gst = subtotal * 0.18;
              total = subtotal + gst;
            }
            return (
              <div key={bill.id || idx} className="rounded-2xl shadow-xl bg-gradient-to-br from-white via-gray-50 to-primary-50 border border-primary-100 p-6 flex flex-col gap-4 relative hover:scale-[1.02] transition-transform">
                <div className="flex items-center justify-between mb-2">
                  <span className="flex items-center gap-2 text-primary-700 font-bold text-lg">
                    <FaBoxOpen className="inline-block text-xl" /> Order #{idx + 1}
                  </span>
                  <span className="flex items-center gap-1 text-gray-500 text-sm">
                    <FaCalendarAlt className="inline-block" />
                    {bill.created_at ? new Date(bill.created_at).toLocaleDateString() : '--'}<span className="mx-1">|</span>{bill.created_at ? new Date(bill.created_at).toLocaleTimeString() : '--'}
                  </span>
                </div>
                <div className="flex flex-col gap-1 bg-primary-50/60 rounded-lg p-3 border border-primary-100">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600 font-medium">Subtotal:</span>
                    <span className="font-semibold text-gray-900 flex items-center gap-1"><FaRupeeSign />{hasItems ? subtotal.toFixed(2) : 'NA'}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600 font-medium">GST (18%):</span>
                    <span className="font-semibold text-yellow-700 flex items-center gap-1"><FaRupeeSign />{hasItems ? gst.toFixed(2) : 'NA'}</span>
                  </div>
                  <div className="flex justify-between items-center border-t pt-2 mt-2">
                    <span className="text-lg font-bold text-primary-700">Total (incl. GST):</span>
                    <span className="text-xl font-extrabold text-primary-800 flex items-center gap-1"><FaRupeeSign />{hasItems ? total.toFixed(2) : 'NA'}</span>
                  </div>
                </div>
                <div className="mt-2">
                  <h5 className="font-semibold text-gray-800 mb-1 flex items-center gap-2"><FaCheckCircle className="text-green-500" />Items:</h5>
                  <div className="flex flex-col gap-2">
                    {bill.bill_items?.map((item, index) => (
                      <div key={item.id ?? `${bill.id || idx}-${item.product_name || 'item'}-${index}`}
                           className="flex justify-between items-center bg-white/80 border border-gray-200 rounded-lg px-3 py-2 shadow-sm">
                        <div>
                          <p className="font-medium text-gray-900">{item.product_name}</p>
                          <p className="text-xs text-gray-500">{item.product_category}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-xs text-gray-600">{item.quantity} × <FaRupeeSign className="inline-block" />{item.price}</p>
                          <p className="font-semibold text-primary-700"><FaRupeeSign className="inline-block" />{item.subtotal}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="absolute top-3 right-3 bg-primary-100 text-primary-700 px-3 py-1 rounded-full text-xs font-semibold shadow-sm">
                  {bill.bill_items?.length || 0} items
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
}

export default OrderHistory


