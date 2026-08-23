import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../services/api';
import { ShoppingCart, Search, Plus, Minus, Trash2, CreditCard, Banknote, Smartphone, CheckCircle, Package } from 'lucide-react';

function getProductImage(product: any): string {
  if (!product) return '';
  if (Array.isArray(product.images) && product.images.length > 0) return product.images[0];
  if (typeof product.images === 'string') return product.images;
  if (product.image_url) return product.image_url;
  return '';
}

export default function POSPage() {
  const queryClient = useQueryClient();
  const [cart, setCart] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [customerPhone, setCustomerPhone] = useState('');
  const [storeId, setStoreId] = useState('');
  const [showSuccess, setShowSuccess] = useState(false);
  const [processing, setProcessing] = useState(false);

  const { data: productsData } = useQuery({
    queryKey: ['products'],
    queryFn: async () => {
      const res = await api.get('/products');
      return res.data.products || [];
    }
  });

  const { data: storesData } = useQuery({
    queryKey: ['stores'],
    queryFn: async () => {
      const res = await api.get('/stores');
      console.log('Stores API response:', res.data);
      if (res.data.stores) return res.data.stores;
      if (res.data.data?.stores) return res.data.data.stores;
      return [];
    }
  });

  useEffect(() => {
    if (storesData && storesData.length > 0 && !storeId) {
      setStoreId(storesData[0].id);
      console.log('Auto-selected store:', storesData[0].name);
    }
  }, [storesData]);

  const products = productsData || [];
  const stores = storesData || [];
  
  const filteredProducts = products.filter((p: any) => 
    p.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.sku?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const addToCart = (product: any) => {
    const existing = cart.find((item: any) => item.id === product.id);
    if (existing) {
      setCart(cart.map((item: any) => 
        item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
      ));
    } else {
      setCart([...cart, { ...product, quantity: 1 }]);
    }
  };

  const removeFromCart = (productId: string) => {
    setCart(cart.filter((item: any) => item.id !== productId));
  };

  const updateQuantity = (productId: string, change: number) => {
    setCart(cart.map((item: any) => {
      if (item.id === productId) {
        const newQuantity = item.quantity + change;
        return newQuantity > 0 ? { ...item, quantity: newQuantity } : item;
      }
      return item;
    }).filter((item: any) => item.quantity > 0));
  };

  const subtotal = cart.reduce((sum: number, item: any) => sum + (parseFloat(item.selling_price) * item.quantity), 0);
  const vat = subtotal * 0.16;
  const total = subtotal + vat;

  const handleCheckout = async () => {
    if (cart.length === 0) {
      alert('Cart is empty');
      return;
    }
    if (!storeId) {
      alert('Please select a store');
      return;
    }
    
    setProcessing(true);
    
    try {
      const payload = {
        storeId: storeId,
        items: cart.map((item: any) => ({
          productId: item.id,
          quantity: item.quantity,
          unitPrice: parseFloat(item.selling_price),
        })),
        paymentMethod: paymentMethod,
        customerPhone: customerPhone || null,
        amountTendered: total,
        discount: 0,
      };
      
      console.log('Checkout payload:', payload);
      
      const res = await api.post('/pos/sale', payload);
      console.log('Checkout response:', res.data);
      
      queryClient.invalidateQueries({ queryKey: ['products'] });
      setCart([]);
      setCustomerPhone('');
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    } catch (error: any) {
      console.error('Checkout error:', error);
      const errorMsg = error.response?.data?.error || error.response?.data?.message || 'Checkout failed';
      alert(errorMsg);
    } finally {
      setProcessing(false);
    }
  };

  const canCheckout = cart.length > 0 && storeId && !processing;

  return (
    <div className="flex gap-4 h-[calc(100vh-120px)]">
      <div className="flex-1 flex flex-col gap-3">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search products..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 border border-slate-300 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <select
            value={storeId}
            onChange={(e) => setStoreId(e.target.value)}
            className="px-3 py-2.5 border border-slate-300 rounded-xl text-sm bg-white min-w-[150px]"
          >
            <option value="">Select Store</option>
            {stores.map((store: any) => (
              <option key={store.id} value={store.id}>{store.name}</option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-3 lg:grid-cols-4 gap-3 overflow-y-auto flex-1">
          {filteredProducts.map((product: any) => {
            const img = getProductImage(product);
            return (
              <button
                key={product.id}
                onClick={() => addToCart(product)}
                className="card-3d p-3 text-left hover:scale-[1.02] transition-all duration-200"
              >
                <div className="w-full h-28 bg-slate-100 rounded-lg mb-2 flex items-center justify-center overflow-hidden">
                  {img ? (
                    <img src={img} alt={product.name} className="w-full h-full object-cover" />
                  ) : (
                    <Package size={28} className="text-slate-400" />
                  )}
                </div>
                <p className="font-semibold text-slate-800 text-xs truncate">{product.name}</p>
                <p className="text-blue-600 font-bold text-sm mt-0.5">KES {parseFloat(product.selling_price).toLocaleString()}</p>
              </button>
            );
          })}
        </div>
      </div>

      <div className="w-[380px] card-3d flex flex-col">
        <div className="p-4 border-b border-slate-200">
          <h2 className="font-bold text-slate-800 flex items-center gap-2">
            <ShoppingCart size={18} className="text-blue-600" />
            Cart ({cart.length})
          </h2>
        </div>

        <div className="flex-1 overflow-y-auto p-3 space-y-2">
          {cart.length === 0 ? (
            <div className="text-center py-12">
              <ShoppingCart size={40} className="text-slate-300 mx-auto mb-3" />
              <p className="text-slate-500 text-sm">Cart is empty</p>
              <p className="text-slate-400 text-xs mt-1">Click products to add</p>
            </div>
          ) : (
            cart.map((item: any) => (
              <div key={item.id} className="flex items-center gap-2 bg-slate-50 rounded-lg p-2">
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-slate-800 text-xs truncate">{item.name}</p>
                  <p className="text-blue-600 text-xs font-bold">KES {parseFloat(item.selling_price).toLocaleString()}</p>
                </div>
                <div className="flex items-center gap-1">
                  <button onClick={() => updateQuantity(item.id, -1)} className="p-0.5 hover:bg-slate-200 rounded"><Minus size={12} /></button>
                  <span className="font-bold text-xs w-6 text-center">{item.quantity}</span>
                  <button onClick={() => updateQuantity(item.id, 1)} className="p-0.5 hover:bg-slate-200 rounded"><Plus size={12} /></button>
                </div>
                <button onClick={() => removeFromCart(item.id)} className="p-0.5 hover:bg-red-50 rounded text-red-500"><Trash2 size={12} /></button>
              </div>
            ))
          )}
        </div>

        <div className="p-4 border-t border-slate-200 space-y-2">
          <div className="flex justify-between text-xs">
            <span>Subtotal</span>
            <span>KES {subtotal.toLocaleString()}</span>
          </div>
          <div className="flex justify-between text-xs">
            <span>VAT (16%)</span>
            <span>KES {vat.toLocaleString()}</span>
          </div>
          <div className="flex justify-between text-sm font-bold">
            <span>Total</span>
            <span className="text-blue-600">KES {total.toLocaleString()}</span>
          </div>

          <div className="grid grid-cols-3 gap-1.5 pt-2">
            {[
              { id: 'cash', label: 'Cash', icon: Banknote },
              { id: 'mpesa', label: 'M-Pesa', icon: Smartphone },
              { id: 'card', label: 'Card', icon: CreditCard },
            ].map((method) => {
              const Icon = method.icon;
              return (
                <button
                  key={method.id}
                  onClick={() => setPaymentMethod(method.id)}
                  className={'p-2 rounded-lg text-center transition border ' + (paymentMethod === method.id ? 'bg-blue-50 border-blue-500' : 'border-slate-200')}
                >
                  <Icon size={16} className="mx-auto mb-0.5 text-slate-600" />
                  <span className="text-[10px] font-semibold">{method.label}</span>
                </button>
              );
            })}
          </div>

          <button
            onClick={handleCheckout}
            disabled={!canCheckout}
            className={'w-full py-2.5 text-sm rounded-lg font-semibold transition ' + (canCheckout ? 'bg-blue-600 text-white hover:bg-blue-700' : 'bg-slate-200 text-slate-400 cursor-not-allowed')}
          >
            {processing ? 'Processing...' : cart.length === 0 ? 'Add items to cart' : 'Complete Sale - KES ' + total.toLocaleString()}
          </button>
        </div>
      </div>

      {showSuccess && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white rounded-2xl p-8 text-center modal-animation">
            <CheckCircle size={48} className="text-green-500 mx-auto mb-3" />
            <h2 className="text-xl font-bold text-slate-800">Sale Complete!</h2>
            <p className="text-slate-500 text-sm mt-1">KES {total.toLocaleString()}</p>
            <button onClick={() => setShowSuccess(false)} className="btn-premium mt-4">Close</button>
          </div>
        </div>
      )}
    </div>
  );
}
