import { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { updateQuantity, removeFromCart, clearCart } from '../../store/slices/cartSlice';
import { createBill } from '../../store/slices/billSlice';
import toast from 'react-hot-toast';

const ShoppingCart = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { items, total, itemCount } = useSelector((state) => state.cart);
  const { user } = useSelector((state) => state.auth);
  
  const [customerDetails, setCustomerDetails] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
  });
  const [isProcessing, setIsProcessing] = useState(false);
  const [showValidation, setShowValidation] = useState(false);

  // Pre-fill customer details from user data
  useEffect(() => {
    if (user) {
      setCustomerDetails({
        name: `${user.first_name || ''} ${user.last_name || ''}`.trim() || user.username,
        email: user.email || '',
        phone: user.phone || '',
        address: user.address || '',
      });
    }
  }, [user]);

  const handleQuantityChange = (productId, newQuantity) => {
    if (newQuantity <= 0) {
      dispatch(removeFromCart(productId));
    } else {
      dispatch(updateQuantity({ productId, quantity: newQuantity }));
    }
  };

  const handleRemoveItem = (productId) => {
    dispatch(removeFromCart(productId));
    toast.success('Item removed from cart');
  };

  const handleInputChange = (e) => {
    setCustomerDetails({
      ...customerDetails,
      [e.target.name]: e.target.value,
    });
  };

  const isCustomerDetailsValid = () =>
    customerDetails.name.trim() &&
    customerDetails.email.trim() &&
    customerDetails.phone.trim() &&
    customerDetails.address.trim();

  const sanitizeErrorMessage = (msg) => {
    if (!msg) return 'Failed to place order';
    const str = typeof msg === 'string' ? msg : JSON.stringify(msg);
    const lower = str.toLowerCase();
    if (lower.includes('<html') || lower.includes('<!doctype') || lower.includes('<body')) {
      return 'Unexpected server response. Please try again. If the issue persists, re-login and retry.';
    }
    return str;
  };

  const isHtmlMessage = (msg) => {
    if (!msg) return false;
    const str = typeof msg === 'string' ? msg : JSON.stringify(msg);
    const lower = str.toLowerCase();
    return lower.includes('<html') || lower.includes('<!doctype') || lower.includes('<body');
  };

  const handleCheckout = async () => {
    if (items.length === 0) {
      toast.error('Your cart is empty');
      return;
    }

    if (!isCustomerDetailsValid()) {
      toast.error('Please fill in all customer details');
      setShowValidation(true);
      return;
    }

    // Validate stock quantities
    for (const item of items) {
      if (item.quantity > item.product.stock_quantity) {
        toast.error(`Insufficient stock for ${item.product.name}`);
        return;
      }
    }

    setIsProcessing(true);
    
    try {
      const billData = {
        customer_name: customerDetails.name,
        customer_email: customerDetails.email,
        customer_phone: customerDetails.phone,
        customer_address: customerDetails.address,
        bill_items: items.map(item => ({
          product: item.product.id,
          quantity: item.quantity,
        })),
      };

      const result = await dispatch(createBill(billData));
      if (createBill.fulfilled.match(result)) {
        dispatch(clearCart());
        toast.success('Order placed successfully!');
        // Redirect user to Orders page to view their newly placed order
        navigate('/user/orders');
      } else {
        const err = result.payload || 'Failed to place order';
        const message = sanitizeErrorMessage(err);
        if (isHtmlMessage(err)) {
          toast.error('Session expired or not authenticated. Please login again.');
          navigate('/login');
          return;
        }
        throw new Error(message);
      }
    } catch (error) {
      const msg = error?.message || 'Failed to place order';
      if (isHtmlMessage(msg)) {
        toast.error('Session expired or not authenticated. Please login again.');
        navigate('/login');
        return;
      }
      toast.error(sanitizeErrorMessage(msg));
    } finally {
      setIsProcessing(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="text-6xl mb-4">🛒</div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Your cart is empty</h2>
        <p className="text-gray-600 mb-6">Add some products to get started!</p>
        <Link to="/user" className="btn-primary">
          Continue Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">Shopping Cart</h2>
        <span className="text-lg text-gray-600">
          {itemCount} {itemCount === 1 ? 'item' : 'items'}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Cart Items */}
        <div className="lg:col-span-2">
          <div className="bg-white shadow rounded-lg">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900">Cart Items</h3>
            </div>
            <div className="divide-y divide-gray-200">
              {items.map((item) => (
                <div key={item.product.id} className="p-6">
                  <div className="flex items-center space-x-4">
                    {(item.product.image || item.product.image_url) && (
                      <img
                        src={item.product.image_url || item.product.image}
                        alt={item.product.name}
                        className="w-16 h-16 object-cover rounded-lg"
                      />
                    )}
                    <div className="flex-1">
                      <h4 className="text-lg font-medium text-gray-900">
                        {item.product.name}
                      </h4>
                      <p className="text-sm text-gray-500">
                        {item.product.category}
                      </p>
                      <p className="text-lg font-semibold text-gray-900">
                        ₹{item.price}
                      </p>
                    </div>
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => handleQuantityChange(item.product.id, item.quantity - 1)}
                        className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center hover:bg-gray-300"
                        aria-label={`Decrease quantity of ${item.product.name}`}
                      >
                        -
                      </button>
                      <span className="w-8 text-center">{item.quantity}</span>
                      <button
                        onClick={() => handleQuantityChange(item.product.id, item.quantity + 1)}
                        disabled={item.quantity >= item.product.stock_quantity}
                        className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed"
                        aria-label={`Increase quantity of ${item.product.name}`}
                      >
                        +
                      </button>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-semibold text-gray-900">
                        ₹{item.subtotal.toFixed(2)}
                      </p>
                      <button
                        onClick={() => handleRemoveItem(item.product.id)}
                        className="text-red-600 hover:text-red-800 text-sm"
                        aria-label={`Remove ${item.product.name} from cart`}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-1">
          <div className="bg-white shadow rounded-lg p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Order Summary</h3>
            
            {/* Customer Details */}
            <div className="mb-4 space-y-3">
              <h4 className="text-sm font-medium text-gray-700">Customer Details</h4>
              
              <div>
                <label htmlFor="name" className="block text-xs font-medium text-gray-600 mb-1">
                  Full Name *
                </label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  value={customerDetails.name}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  placeholder="Enter full name"
                  required
                />
                {showValidation && !customerDetails.name.trim() && (
                  <p className="mt-1 text-xs text-red-600">Full Name is required.</p>
                )}
              </div>
              
              <div>
                <label htmlFor="email" className="block text-xs font-medium text-gray-600 mb-1">
                  Email *
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  value={customerDetails.email}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  placeholder="Enter email"
                  required
                />
                {showValidation && !customerDetails.email.trim() && (
                  <p className="mt-1 text-xs text-red-600">Email is required.</p>
                )}
              </div>
              
              <div>
                <label htmlFor="phone" className="block text-xs font-medium text-gray-600 mb-1">
                  Phone *
                </label>
                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  value={customerDetails.phone}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  placeholder="Enter phone number"
                  required
                />
                {showValidation && !customerDetails.phone.trim() && (
                  <p className="mt-1 text-xs text-red-600">Phone is required.</p>
                )}
              </div>
              
              <div>
                <label htmlFor="address" className="block text-xs font-medium text-gray-600 mb-1">
                  Address *
                </label>
                <textarea
                  id="address"
                  name="address"
                  rows={2}
                  value={customerDetails.address}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  placeholder="Enter address"
                  required
                />
                {showValidation && !customerDetails.address.trim() && (
                  <p className="mt-1 text-xs text-red-600">Address is required.</p>
                )}
              </div>
            </div>

            {/* Order Details */}
            <div className="space-y-2 mb-4">
              <div className="flex justify-between">
                <span className="text-gray-600">Subtotal:</span>
                <span className="font-medium">₹{total.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Items:</span>
                <span className="font-medium">{itemCount}</span>
              </div>
              {/* GST Calculation */}
              <div className="flex justify-between">
                <span className="text-gray-600">GST (18%):</span>
                <span className="font-medium">₹{(total * 0.18).toFixed(2)}</span>
              </div>
              <div className="border-t pt-2">
                <div className="flex justify-between">
                  <span className="text-lg font-semibold">Total (incl. GST):</span>
                  <span className="text-lg font-semibold">₹{(total * 1.18).toFixed(2)}</span>
                </div>
              </div>
            </div>

            {/* Checkout Button */}
            <button
              onClick={handleCheckout}
              disabled={isProcessing || !isCustomerDetailsValid()}
              className="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isProcessing ? 'Processing...' : 'Place Order'}
            </button>

            <div className="mt-4 text-center">
              <Link
                to="/user"
                className="text-primary-600 hover:text-primary-800 text-sm"
              >
                Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ShoppingCart;