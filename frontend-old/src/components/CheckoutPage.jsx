import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api, { setAuthToken } from '../services/api';

export default function CheckoutPage({ product, onClose }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [quantity, setQuantity] = useState(1);
  const [shippingAddress, setShippingAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('mpesa');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  if (!user) {
    return (
      <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl max-w-md w-full p-8 text-center">
          <p className="text-xl font-bold mb-4">Please Sign In to Order</p>
          <p className="text-gray-500 mb-6">You need an account to place orders.</p>
          <button onClick={() => navigate('/login')} className="bg-amber-700 text-white px-8 py-3 rounded-xl font-bold hover:bg-amber-800 transition">Sign In</button>
          <button onClick={onClose} className="block mx-auto mt-3 text-gray-400 hover:text-gray-600">Cancel</button>
        </div>
      </div>
    );
  }

  const total = parseFloat(product.selling_price) * quantity;

  const handleOrder = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const token = localStorage.getItem('token');
      setAuthToken(token);
      await api.post('/orders', {
        customerId: user.id,
        storeId: product.stockByStore?.[0]?.store_id || '4198fffe-0325-4c68-92b3-699cb9c117cc',
        items: [{ productId: product.id, quantity }],
        shippingAddress: shippingAddress || 'Store Pickup',
        paymentMethod,
        notes: 'Online order - ' + phone,
      });
      setSuccess(true);
      setTimeout(() => { onClose?.(); navigate('/account'); }, 2000);
    } catch (err) {
      setError(err.response?.data?.error || 'Order failed.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl max-w-md w-full p-8 text-center">
          <div className="text-6xl mb-4">S</div>
          <h2 className="text-2xl font-bold text-green-700 mb-2">Order Placed!</h2>
          <p className="text-gray-500">Redirecting to your account...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-lg w-full p-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Checkout</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-2xl">X</button>
        </div>
        <div className="bg-amber-50 rounded-xl p-4 mb-6">
          <div className="flex gap-4">
            <div className="w-20 h-20 bg-gray-200 rounded-lg flex items-center justify-center text-2xl">S</div>
            <div>
              <h3 className="font-bold text-gray-800">{product.name}</h3>
              <p className="text-amber-700 font-bold text-lg">KES {parseFloat(product.selling_price).toLocaleString()}</p>
            </div>
          </div>
        </div>
        <form onSubmit={handleOrder} className="space-y-4">
          {error && <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">{error}</div>}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Quantity</label>
            <div className="flex items-center gap-3">
              <button type="button" onClick={() => setQuantity(Math.max(1, quantity - 1))} className="w-10 h-10 rounded-lg bg-gray-200 text-xl font-bold">-</button>
              <span className="text-xl font-bold w-8 text-center">{quantity}</span>
              <button type="button" onClick={() => setQuantity(quantity + 1)} className="w-10 h-10 rounded-lg bg-gray-200 text-xl font-bold">+</button>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
            <input type="tel" value={phone} onChange={e => setPhone(e.target.value)} placeholder="+254700000000" className="w-full border rounded-xl px-4 py-3" required />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Delivery Address</label>
            <textarea value={shippingAddress} onChange={e => setShippingAddress(e.target.value)} placeholder="Your delivery address" rows={2} className="w-full border rounded-xl px-4 py-3" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Payment Method</label>
            <select value={paymentMethod} onChange={e => setPaymentMethod(e.target.value)} className="w-full border rounded-xl px-4 py-3">
              <option value="mpesa">M-Pesa</option>
              <option value="cash">Cash on Delivery</option>
              <option value="card">Card Payment</option>
            </select>
          </div>
          <div className="border-t pt-4">
            <div className="flex justify-between text-lg font-bold">
              <span>Total:</span>
              <span className="text-amber-700">KES {total.toLocaleString()}</span>
            </div>
          </div>
          <button type="submit" disabled={loading}
            className="w-full bg-amber-700 text-white py-4 rounded-xl font-bold text-lg hover:bg-amber-800 disabled:opacity-50 transition">
            {loading ? 'Placing Order...' : 'Place Order'}
          </button>
        </form>
      </div>
    </div>
  );
}
