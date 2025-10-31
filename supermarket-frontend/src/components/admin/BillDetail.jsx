import { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchBill } from '../../store/slices/billSlice';

const BillDetail = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const { currentBill, loading } = useSelector((state) => state.bills);

  useEffect(() => {
    if (id) dispatch(fetchBill(id));
  }, [dispatch, id]);

  if (loading || !currentBill) {
    return <div className="flex justify-center items-center h-32">Loading bill details...</div>;
  }

  return (
    <div className="max-w-lg mx-auto bg-white shadow rounded-lg p-6 mt-8">
      <h2 className="text-2xl font-bold mb-4">Bill #{currentBill.id}</h2>
      <p className="mb-2"><strong>Customer:</strong> {currentBill.customer_name}</p>
      <p className="mb-2"><strong>Email:</strong> {currentBill.customer_email}</p>
      <p className="mb-2"><strong>Total Amount:</strong> ₹{currentBill.total_amount}</p>
      <p className="mb-2"><strong>Date:</strong> {new Date(currentBill.created_at).toLocaleString()}</p>
      <h3 className="text-lg font-semibold mt-4 mb-2">Items</h3>
      <ul className="list-disc pl-5">
        {currentBill.bill_items?.map(item => (
          <li key={item.id}>
            {item.product_name} - Qty: {item.quantity} - ₹{item.price}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default BillDetail;
