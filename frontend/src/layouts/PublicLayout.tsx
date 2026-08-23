import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../stores/auth.store';
import Logo from '../components/Logo';
import { ShoppingCart, Menu, X, User, LogOut, Minus, Plus, CreditCard, Home, Package, Phone, Info, Heart } from 'lucide-react';
import { FacebookIcon, InstagramIcon, TwitterIcon, TikTokIcon, YouTubeIcon, WhatsAppIcon, LinkedInIcon } from '../components/SocialIcons';
import api from '../services/api';
import toast from 'react-hot-toast';
import { generateReceipt } from '../utils/receipt';

const navLinks = [
  { path: '/shop', label: 'Home', icon: Home },
  { path: '/shop/products', label: 'Products', icon: Package },
  { path: '/shop/contact', label: 'Contact', icon: Phone },
  { path: '/shop/about', label: 'About', icon: Info },
];

export default function PublicLayout({ children }) {
  const { user, isAuthenticated, logout } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [cartOpen, setCartOpen] = useState(false);
  const [cart, setCart] = useState([]);
  const [checkingOut, setCheckingOut] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('mpesa');
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem('cart') || '[]');
    setCart(saved);
    const handleScroll = () => setScrolled(window.scrollY > 30);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const total = subtotal * 1.16;

  const updateQty = (productId, delta) => {
    const updated = cart.map(item => item.productId === productId ? { ...item, quantity: Math.max(0, item.quantity + delta) } : item).filter(item => item.quantity > 0);
    setCart(updated); localStorage.setItem('cart', JSON.stringify(updated));
  };

  const removeItem = (productId) => {
    const updated = cart.filter(item => item.productId !== productId);
    setCart(updated); localStorage.setItem('cart', JSON.stringify(updated));
  };

  const checkout = async () => {
    if (!isAuthenticated) { toast.error('Please sign in'); navigate('/login'); return; }
    const phone = paymentMethod === 'mpesa' ? prompt('Enter M-Pesa phone:') : '';
    if (paymentMethod === 'mpesa' && !phone) return;
    setCheckingOut(true);
    try {
      const orderRes = await api.post('/orders', { customerId: user?.id, storeId: '4198fffe-0325-4c68-92b3-699cb9c117cc', items: cart.map(item => ({ productId: item.productId, quantity: item.quantity })), paymentMethod, notes: 'Phone: ' + (phone || 'N/A') });
      const order = orderRes.data.order || orderRes.data.data?.order;
      if (order && paymentMethod === 'mpesa') {
        await api.post('/mpesa/stkpush', { phoneNumber: phone, amount: Math.round(total), orderNumber: order.order_number });
        toast.success('Check your phone for M-Pesa!');
      } else { toast.success('Order placed!'); }
      if (order) generateReceipt(order.id);
      localStorage.setItem('cart', '[]'); setCart([]); setCartOpen(false);
    } catch (err) { toast.error(err.response?.data?.error?.message || 'Failed'); }
    finally { setCheckingOut(false); }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <nav className={'sticky top-0 z-50 transition-all duration-300 border-b ' + (scrolled ? 'glass shadow-lg' : 'bg-white border-gray-100')}>
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <Link to="/shop" className="flex-shrink-0"><Logo size="sm" /></Link>
          <div className="hidden md:flex items-center gap-1 ml-8">
            {navLinks.map(link => {
              const Icon = link.icon;
              const isActive = location.pathname === link.path;
              return (
                <Link key={link.path} to={link.path} className={'flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition-all ' + (isActive ? 'bg-amber-100 text-amber-700' : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900')}>
                  <Icon size={16} /> {link.label}
                </Link>
              );
            })}
          </div>
          <div className="flex items-center gap-3">
            {isAuthenticated ? (
              <div className="hidden md:flex items-center gap-3">
                <Link to="/shop/account" className="text-gray-600 hover:text-amber-700 font-bold text-sm flex items-center gap-1"><User size={16} /> Account</Link>
                <Link to="/shop/wishlist" className="text-gray-600 hover:text-amber-700 font-bold text-sm flex items-center gap-1"><Heart size={16} /> Wishlist</Link>
                <button onClick={() => { logout(); navigate('/login'); }} className="text-gray-400 hover:text-red-500"><LogOut size={16} /></button>
              </div>
            ) : (
              <div className="hidden md:flex items-center gap-2">
                <Link to="/register" className="text-gray-600 hover:text-amber-700 font-bold text-sm">Sign Up</Link>
                <Link to="/login" className="bg-amber-700 text-white px-5 py-2.5 rounded-xl text-sm font-bold hover:bg-amber-800 transition shadow-lg">Sign In</Link>
              </div>
            )}
            <button onClick={() => setCartOpen(true)} className="relative p-2 hover:bg-amber-50 rounded-xl transition">
              <ShoppingCart size={20} className="text-gray-700" />
              {cartCount > 0 && <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold">{cartCount}</span>}
            </button>
          </div>
        </div>
      </nav>

      <main className="flex-1">{children}</main>

      {cartOpen && (
        <>
          <div className="fixed inset-0 bg-black/50 z-50" onClick={() => setCartOpen(false)} />
          <div className="fixed right-0 top-0 h-full w-96 bg-white z-50 shadow-2xl flex flex-col">
            <div className="flex items-center justify-between p-4 border-b"><h2 className="text-xl font-black">Cart ({cartCount})</h2><button onClick={() => setCartOpen(false)}><X size={24} /></button></div>
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {cart.map(item => (
                <div key={item.productId} className="flex gap-3 bg-gray-50 rounded-xl p-3">
                  <div className="w-16 h-16 bg-gray-200 rounded-lg flex items-center justify-center text-xs">{item.image ? <img src={item.image} className="w-full h-full object-cover rounded-lg" /> : 'IMG'}</div>
                  <div className="flex-1 min-w-0"><p className="font-bold text-sm truncate">{item.name}</p><p className="text-amber-700 font-black">KES {item.price.toLocaleString()}</p>
                    <div className="flex items-center gap-1 mt-1">
                      <button onClick={() => updateQty(item.productId, -1)} className="w-6 h-6 rounded bg-gray-200"><Minus size={10} /></button>
                      <span className="w-6 text-center text-sm font-bold">{item.quantity}</span>
                      <button onClick={() => updateQty(item.productId, 1)} className="w-6 h-6 rounded bg-gray-200"><Plus size={10} /></button>
                      <button onClick={() => removeItem(item.productId)} className="ml-auto text-red-400"><Trash2 size={14} /></button>
                    </div>
                  </div>
                </div>
              ))}
              {cart.length === 0 && <p className="text-center text-gray-400 py-8">Cart is empty</p>}
            </div>
            {cart.length > 0 && (
              <div className="p-4 border-t">
                <div className="flex justify-between text-lg font-black mb-3"><span>Total</span><span className="text-amber-700">KES {total.toLocaleString()}</span></div>
                <select value={paymentMethod} onChange={e => setPaymentMethod(e.target.value)} className="w-full border rounded-xl px-3 py-2 mb-3">
                  <option value="mpesa">M-Pesa</option><option value="cash">Cash on Delivery</option>
                </select>
                <button onClick={checkout} disabled={checkingOut} className="w-full bg-green-700 text-white py-3 rounded-xl font-black hover:bg-green-800 disabled:opacity-50"><CreditCard size={18} className="inline mr-2" />{checkingOut ? 'Processing...' : 'Checkout'}</button>
              </div>
            )}
          </div>
        </>
      )}

      <footer className="bg-gray-900 text-gray-400 py-12 mt-auto">
        <div className="max-w-7xl mx-auto px-4 grid md:grid-cols-4 gap-8">
          <div><h3 className="text-white font-black mb-3">FurniShop</h3><p className="text-sm">Premium furniture since 2026.</p></div>
          <div><h3 className="text-white font-bold mb-3">Pages</h3>{navLinks.map(l => <Link key={l.path} to={l.path} className="block text-sm hover:text-amber-400 py-0.5">{l.label}</Link>)}</div>
          <div><h3 className="text-white font-bold mb-3">Contact</h3><p className="text-sm">0728358134</p><p className="text-sm">pauln7077@gmail.com</p><p className="text-sm">Nairobi, Kenya</p></div>
          <div>
            <h3 className="text-white font-bold mb-3">Follow Us</h3>
            <div className="flex flex-wrap gap-3">
              {[
                { Icon: FacebookIcon, url: 'https://facebook.com/furnishop', color: 'hover:bg-blue-600' },
                { Icon: InstagramIcon, url: 'https://instagram.com/furnishop', color: 'hover:bg-pink-600' },
                { Icon: TwitterIcon, url: 'https://x.com/furnishop', color: 'hover:bg-gray-600' },
                { Icon: TikTokIcon, url: 'https://tiktok.com/@furnishop', color: 'hover:bg-gray-600' },
                { Icon: WhatsAppIcon, url: 'https://wa.me/254728358134', color: 'hover:bg-green-600' },
                { Icon: LinkedInIcon, url: 'https://linkedin.com/company/furnishop', color: 'hover:bg-blue-700' },
              ].map((social, i) => {
                const IconComp = social.Icon;
                return (
                  <a key={i} href={social.url} target="_blank" rel="noopener noreferrer"
                    className={'w-10 h-10 rounded-full bg-gray-700 flex items-center justify-center text-white transition-all transform hover:scale-110 hover:shadow-lg ' + social.color}>
                    <IconComp size={16} />
                  </a>
                );
              })}
            </div>
          </div>
        </div>
        <div className="text-center text-sm mt-8 pt-6 border-t border-gray-800 max-w-7xl mx-auto px-4">&copy; 2026 FurniShop. All rights reserved.</div>
      </footer>
    </div>
  );
}
