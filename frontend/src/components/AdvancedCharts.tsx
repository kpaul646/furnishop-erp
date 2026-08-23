import { useQuery } from '@tanstack/react-query';
import api from '../services/api';
import { PieChart, Pie, Cell, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, AreaChart, Area, BarChart, Bar } from 'recharts';

export default function AdvancedCharts() {
  const { data: chartData } = useQuery({
    queryKey: ['advanced-charts'],
    queryFn: async () => {
      const [ordersRes, productsRes] = await Promise.all([
        api.get('/orders'),
        api.get('/products'),
      ]);
      
      const orders = ordersRes.data.data?.orders || ordersRes.data.orders || [];
      const products = productsRes.data.data?.products || productsRes.data.products || [];
      
      // Sales by status
      const statusCounts: any = {};
      orders.forEach((order: any) => {
        const status = order.status || 'unknown';
        statusCounts[status] = (statusCounts[status] || 0) + 1;
      });
      
      const statusData = Object.entries(statusCounts).map(([name, value]) => ({ name, value }));
      
      // Products by category
      const categoryCounts: any = {};
      products.forEach((product: any) => {
        const category = product.category || 'Uncategorized';
        categoryCounts[category] = (categoryCounts[category] || 0) + 1;
      });
      
      const categoryData = Object.entries(categoryCounts).map(([name, value]) => ({ name, value }));
      
      // Revenue trend (last 14 days)
      const last14Days = [...Array(14)].map((_, i) => {
        const date = new Date();
        date.setDate(date.getDate() - (13 - i));
        const dateStr = date.toISOString().split('T')[0];
        const dayOrders = orders.filter((o: any) => {
          const orderDate = new Date(o.created_at).toISOString().split('T')[0];
          return orderDate === dateStr;
        });
        const revenue = dayOrders.reduce((sum: number, o: any) => sum + parseFloat(o.total || 0), 0);
        return {
          date: date.toLocaleDateString('en-KE', { month: 'short', day: 'numeric' }),
          revenue,
          orders: dayOrders.length,
        };
      });
      
      return { statusData, categoryData, last14Days };
    }
  });

  const data = chartData || { statusData: [], categoryData: [], last14Days: [] };
  const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899'];

  return (
    <div className="grid grid-cols-2 gap-6">
      {/* Revenue Trend */}
      <div className="glass-card p-6 col-span-2">
        <h3 className="font-bold text-slate-800 mb-6">Revenue Trend (14 Days)</h3>
        <ResponsiveContainer width="100%" height={300}>
          <AreaChart data={data.last14Days}>
            <defs>
              <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.8}/>
                <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
            <XAxis dataKey="date" tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 12 }} />
            <Tooltip />
            <Area type="monotone" dataKey="revenue" stroke="#3B82F6" fillOpacity={1} fill="url(#colorRevenue)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Order Status Pie Chart */}
      <div className="glass-card p-6">
        <h3 className="font-bold text-slate-800 mb-6">Orders by Status</h3>
        <ResponsiveContainer width="100%" height={250}>
          <PieChart>
            <Pie
              data={data.statusData}
              cx="50%"
              cy="50%"
              labelLine={false}
              outerRadius={80}
              fill="#8884d8"
              dataKey="value"
            >
              {data.statusData.map((entry: any, index: number) => (
                <Cell key={"cell-" + index} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </div>

      {/* Product Categories Bar Chart */}
      <div className="glass-card p-6">
        <h3 className="font-bold text-slate-800 mb-6">Products by Category</h3>
        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={data.categoryData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
            <XAxis dataKey="name" tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 12 }} />
            <Tooltip />
            <Bar dataKey="value" fill="#8B5CF6" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

