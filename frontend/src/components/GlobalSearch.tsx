import { useState, useEffect, useRef } from 'react';
import { Search, X, Package, ShoppingCart, Users, DollarSign, TrendingUp } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

export default function GlobalSearch() {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [results, setResults] = useState<any>({});
  const [isLoading, setIsLoading] = useState(false);
  const searchRef = useRef<any>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const search = async () => {
      if (searchTerm.length < 2) {
        setResults({});
        return;
      }
      setIsLoading(true);
      try {
        const [products, orders, customers] = await Promise.all([
          api.get('/products'),
          api.get('/orders'),
          api.get('/admin/users'),
        ]);
        
        const productList = products.data.data?.products || products.data.products || [];
        const orderList = orders.data.data?.orders || orders.data.orders || [];
        const customerList = customers.data.data?.users || [];
        
        setResults({
          products: productList.filter((p: any) => 
            p.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            p.sku?.toLowerCase().includes(searchTerm.toLowerCase())
          ).slice(0, 5),
          orders: orderList.filter((o: any) => 
            o.order_number?.toLowerCase().includes(searchTerm.toLowerCase())
          ).slice(0, 5),
          customers: customerList.filter((c: any) => 
            c.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            (c.first_name + ' ' + c.last_name).toLowerCase().includes(searchTerm.toLowerCase())
          ).slice(0, 5),
        });
      } catch (error) {
        console.error('Search error:', error);
      }
      setIsLoading(false);
    };

    const debounce = setTimeout(search, 300);
    return () => clearTimeout(debounce);
  }, [searchTerm]);

  const handleNavigate = (path: string) => {
    setIsOpen(false);
    setSearchTerm('');
    navigate(path);
  };

  return (
    <div ref={searchRef} className="relative">
      {/* Search Input */}
      <div className="relative">
        <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          placeholder="Search everything..."
          value={searchTerm}
          onChange={(e) => { setSearchTerm(e.target.value); setIsOpen(true); }}
          onFocus={() => setIsOpen(true)}
          className="w-[300px] pl-10 pr-4 py-2 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
        />
        {searchTerm && (
          <button
            onClick={() => { setSearchTerm(''); setResults({}); }}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
          >
            <X size={14} />
          </button>
        )}
      </div>

      {/* Results Dropdown */}
      {isOpen && searchTerm.length >= 2 && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-2xl border border-slate-200 overflow-hidden z-50 max-h-[500px] overflow-y-auto">
          {isLoading ? (
            <div className="p-4 text-center">
              <div className="loading-spinner mx-auto" />
            </div>
          ) : (
            <div>
              {/* Products */}
              {results.products?.length > 0 && (
                <div>
                  <div className="px-4 py-2 bg-slate-50 text-xs font-semibold text-slate-600">PRODUCTS</div>
                  {results.products.map((product: any) => (
                    <button
                      key={product.id}
                      onClick={() => handleNavigate('/admin/products')}
                      className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-blue-50 transition text-left"
                    >
                      <Package size={16} className="text-blue-600" />
                      <div className="flex-1">
                        <p className="text-sm font-semibold text-slate-800">{product.name}</p>
                        <p className="text-xs text-slate-500">{product.sku} | KES {product.price}</p>
                      </div>
                    </button>
                  ))}
                </div>
              )}

              {/* Orders */}
              {results.orders?.length > 0 && (
                <div>
                  <div className="px-4 py-2 bg-slate-50 text-xs font-semibold text-slate-600">ORDERS</div>
                  {results.orders.map((order: any) => (
                    <button
                      key={order.id}
                      onClick={() => handleNavigate('/admin/orders')}
                      className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-blue-50 transition text-left"
                    >
                      <ShoppingCart size={16} className="text-green-600" />
                      <div className="flex-1">
                        <p className="text-sm font-semibold text-slate-800">{order.order_number}</p>
                        <p className="text-xs text-slate-500">KES {order.total} | {order.status}</p>
                      </div>
                    </button>
                  ))}
                </div>
              )}

              {/* Customers */}
              {results.customers?.length > 0 && (
                <div>
                  <div className="px-4 py-2 bg-slate-50 text-xs font-semibold text-slate-600">CUSTOMERS</div>
                  {results.customers.map((customer: any) => (
                    <button
                      key={customer.id}
                      onClick={() => handleNavigate('/admin/sales/customers')}
                      className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-blue-50 transition text-left"
                    >
                      <Users size={16} className="text-purple-600" />
                      <div className="flex-1">
                        <p className="text-sm font-semibold text-slate-800">
                          {customer.first_name ? customer.first_name + ' ' + customer.last_name : customer.email}
                        </p>
                        <p className="text-xs text-slate-500">{customer.email}</p>
                      </div>
                    </button>
                  ))}
                </div>
              )}

              {/* No Results */}
              {(!results.products?.length && !results.orders?.length && !results.customers?.length) && (
                <div className="p-8 text-center">
                  <Search size={32} className="text-slate-300 mx-auto mb-3" />
                  <p className="text-sm text-slate-500">No results found for "{searchTerm}"</p>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
