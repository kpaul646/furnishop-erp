import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import api from '../../services/api';
import { useAuthStore } from '../../stores/auth.store';
import { generateReceipt } from '../../utils/receipt';
import { Package, ShoppingCart, Minus, Plus, Truck, Shield, RotateCcw, ChevronLeft, ChevronRight, Tag, X } from 'lucide-react';
import toast from 'react-hot-toast';

export default function ProductDetailPage() {
  const { slug } = useParams();
  const { user } = useAuthStore();
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);
  const [showQuickBuy, setShowQuickBuy] = useState(false);
  const [quickPaymentMethod, setQuickPaymentMethod] = useState('mpesa');

  const { data: product, isLoading } = useQuery({
    queryKey: ['product', slug],
    queryFn: async () => { const res = await api.get('/public/products/' + slug); return res.data.product || res.data.data?.product; },
  });

  if (isLoading) return <div className="text-center py-12">Loading...</div>;
  if (!product) return <div className="text-center py-12">Not found</div>;

  const addToCart = () => {
    const cart = JSON.parse(localStorage.getItem('cart') || '[]');
    const existing = cart.find(item => item.productId === product.id);
    if (existing) { existing.quantity += quantity; } 
    else { cart.push({ productId: product.id, name: product.name, slug: product.slug, price: parseFloat(product.selling_price), quantity, image: product.images?.[0] || '', sku: product.sku }); }
    localStorage.setItem('cart', JSON.stringify(cart));
    toast.success('Added to cart!');
  };

  const quickBuy = async () => {
    if (quickPaymentMethod === 'mpesa') {
      const phone = prompt('Enter M-Pesa phone (e.g., 254712345678):');
      if (!phone) return;
      try {
        const res = await api.post('/orders', { customerId: user?.id, storeId: '4198fffe-0325-4c68-92b3-699cb9c117cc', items: [{ productId: product.id, quantity }], paymentMethod: 'mpesa', notes: 'Quick buy' });
        const order = res.data.order || res.data.data?.order;
        if (order) {
          await api.post('/mpesa/stkpush', { phoneNumber: phone, amount: Math.round(parseFloat(product.selling_price) * quantity * 1.16), orderNumber: order.order_number });
          toast.success('Check your phone for M-Pesa!');
          generateReceipt(order.id);
        }
        setShowQuickBuy(false);
      } catch (err) { toast.error('Failed'); }
    } else {
      addToCart(); window.location.href = '/shop';
    }
  };

  const total = parseFloat(product.selling_price) * quantity * 1.16;

  return (
    <div className="bg-gray-50 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 py-4"><Link to="/shop" className="text-sm text-gray-500 hover:text-amber-700">← Back to Shop</Link></div>
      <div className="max-w-7xl mx-auto px-4 pb-12">
        <div className="bg-white rounded-3xl shadow-xl overflow-hidden">
          <div className="grid md:grid-cols-2">
            <div className="bg-gray-100 h-[400px] flex items-center justify-center relative">
              {product.images?.[selectedImage] ? <img src={product.images[selectedImage]} className="w-full h-full object-cover" /> : <Package size={80} className="text-gray-300" />}
              {product.images?.length > 1 && (
                <div className="absolute bottom-4 left-4 right-4 flex gap-2">
                  {product.images.map((img, i) => <button key={i} onClick={() => setSelectedImage(i)} className={'w-16 h-16 rounded-xl overflow-hidden border-2 ' + (i === selectedImage ? 'border-amber-500' : 'border-white')}><img src={img} className="w-full h-full object-cover" /></button>)}
                </div>
              )}
            </div>
            <div className="p-8">
              <p className="text-amber-600 font-bold uppercase text-sm">{product.category_name}</p>
              <h1 className="text-3xl font-black text-gray-900 mt-2">{product.name}</h1>
              <p className="text-4xl font-black text-amber-700 mt-4">KES {parseFloat(product.selling_price).toLocaleString()}</p>
              <p className="text-sm text-gray-400 mt-1">SKU: {product.sku}</p>
              
              <div className="mt-4">{product.inStock ? <span className="bg-green-100 text-green-700 px-4 py-2 rounded-full text-sm font-bold">{product.totalStock} in stock</span> : <span className="bg-red-100 text-red-700 px-4 py-2 rounded-full text-sm font-bold">Sold Out</span>}</div>
              
              {product.description && <p className="mt-4 text-gray-600">{product.description}</p>}
              
              <div className="grid grid-cols-2 gap-3 mt-6">
                {product.material && <div className="bg-gray-50 rounded-xl p-3"><p className="text-xs text-gray-500">Material</p><p className="font-bold">{product.material}</p></div>}
                {product.color && <div className="bg-gray-50 rounded-xl p-3"><p className="text-xs text-gray-500">Color</p><p className="font-bold">{product.color}</p></div>}
                {product.dimensions && <div className="bg-gray-50 rounded-xl p-3"><p className="text-xs text-gray-500">Dimensions</p><p className="font-bold">{product.dimensions}</p></div>}
                {product.brand && <div className="bg-gray-50 rounded-xl p-3"><p className="text-xs text-gray-500">Brand</p><p className="font-bold">{product.brand}</p></div>}
              </div>

              {product.inStock && (
                <div className="mt-8 space-y-3">
                  <div className="flex items-center gap-4">
                    <span className="font-bold">Qty:</span>
                    <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="w-10 h-10 rounded-xl bg-gray-100"><Minus size={16} /></button>
                    <span className="w-12 text-center font-black text-lg">{quantity}</span>
                    <button onClick={() => setQuantity(quantity + 1)} className="w-10 h-10 rounded-xl bg-gray-100"><Plus size={16} /></button>
                  </div>
                  <div className="flex gap-3">
                    <button onClick={addToCart} className="flex-1 bg-amber-700 text-white py-4 rounded-2xl font-black hover:bg-amber-800"><ShoppingCart size={20} className="inline mr-2" />Add to Cart</button>
                    <button onClick={() => setShowQuickBuy(true)} className="flex-1 bg-green-700 text-white py-4 rounded-2xl font-black hover:bg-green-800">Buy Now</button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {showQuickBuy && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-4"><h3 className="text-xl font-black">Quick Checkout</h3><button onClick={() => setShowQuickBuy(false)}><X size={20} /></button></div>
            <div className="bg-amber-50 rounded-xl p-4 mb-4"><p className="font-bold">{product.name}</p><p className="text-sm text-gray-500">Qty: {quantity} × KES {parseFloat(product.selling_price).toLocaleString()}</p><p className="text-2xl font-black text-amber-700 mt-2">KES {total.toLocaleString()}</p></div>
            <select value={quickPaymentMethod} onChange={e => setQuickPaymentMethod(e.target.value)} className="w-full border rounded-xl px-3 py-3 mb-4">
              <option value="mpesa">📱 M-Pesa</option>
              <option value="cash">💵 Cash on Delivery</option>
              <option value="card">💳 Card (Coming Soon)</option>
              <option value="paypal">🅿️ PayPal (Coming Soon)</option>
            </select>
            <button onClick={quickBuy} className="w-full bg-green-700 text-white py-3 rounded-xl font-black text-lg hover:bg-green-800">
              {quickPaymentMethod === 'mpesa' ? '📱 Pay with M-Pesa' : '✅ Place Order'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

