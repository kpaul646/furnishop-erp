import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '../services/api';
import { RefreshCw, Pause, Play } from 'lucide-react';

export default function RealTimeDashboard() {
  const [isLive, setIsLive] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(new Date());

  const { data: metrics, refetch } = useQuery({
    queryKey: ['real-time-metrics'],
    queryFn: async () => {
      const [orders, products, stores] = await Promise.all([
        api.get('/orders'),
        api.get('/products'),
        api.get('/stores'),
      ]);
      
      const ordersList = orders.data.data?.orders || orders.data.orders || [];
      const productsList = products.data.data?.products || products.data.products || [];
      const storesList = stores.data.data?.stores || stores.data.stores || [];
      
      const totalRevenue = ordersList.reduce((s: number, o: any) => s + parseFloat(o.total || 0), 0);
      const totalOrders = ordersList.length;
      const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;
      
      return {
        revenue: totalRevenue,
        orders: totalOrders,
        products: productsList.length,
        stores: storesList.length,
        avgOrderValue,
      };
    },
    refetchInterval: isLive ? 10000 : false,
  });

  const handleManualRefresh = async () => {
    await refetch();
    setLastUpdated(new Date());
  };

  return (
    <div className="glass-card p-4">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <h3 className="font-bold text-slate-800">Real-Time Metrics</h3>
          <span className="text-xs text-slate-400">
            Updated: {lastUpdated.toLocaleTimeString()}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsLive(!isLive)}
            className={'p-2 rounded-lg transition ' + (isLive ? 'bg-green-50 text-green-600' : 'bg-slate-50 text-slate-600')}
          >
            {isLive ? <Pause size={16} /> : <Play size={16} />}
          </button>
          <button
            onClick={handleManualRefresh}
            className="p-2 rounded-lg hover:bg-slate-100 transition"
          >
            <RefreshCw size={16} className="text-slate-600" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-5 gap-4">
        <div className="text-center p-3 bg-blue-50 rounded-lg">
          <p className="text-xs text-slate-600">Revenue</p>
          <p className="text-lg font-bold text-blue-600">KES {(metrics?.revenue || 0).toLocaleString()}</p>
        </div>
        <div className="text-center p-3 bg-green-50 rounded-lg">
          <p className="text-xs text-slate-600">Orders</p>
          <p className="text-lg font-bold text-green-600">{metrics?.orders || 0}</p>
        </div>
        <div className="text-center p-3 bg-purple-50 rounded-lg">
          <p className="text-xs text-slate-600">Avg Order</p>
          <p className="text-lg font-bold text-purple-600">KES {(metrics?.avgOrderValue || 0).toFixed(0)}</p>
        </div>
        <div className="text-center p-3 bg-orange-50 rounded-lg">
          <p className="text-xs text-slate-600">Products</p>
          <p className="text-lg font-bold text-orange-600">{metrics?.products || 0}</p>
        </div>
        <div className="text-center p-3 bg-red-50 rounded-lg">
          <p className="text-xs text-slate-600">Stores</p>
          <p className="text-lg font-bold text-red-600">{metrics?.stores || 0}</p>
        </div>
      </div>
    </div>
  );
}
