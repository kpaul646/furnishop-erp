import { useQuery } from '@tanstack/react-query';
import api from '../../../services/api';

export default function BIDashboardsPage() {
  const { data: products } = useQuery({
    queryKey: ['products-count'],
    queryFn: async () => { const res = await api.get('/products'); return res.data.total || 0; }
  });

  const { data: orders } = useQuery({
    queryKey: ['orders-count'],
    queryFn: async () => { const res = await api.get('/orders'); return res.data.data?.orders || []; }
  });

  const totalRevenue = (orders || []).reduce((sum, o) => sum + parseFloat(o.total || 0), 0);
  const orderCount = (orders || []).length;

  const kpis = [
    { title: 'Total Products', value: products || 0, color: '#0078D4' },
    { title: 'Total Orders', value: orderCount, color: '#107C10' },
    { title: 'Total Revenue', value: 'KES ' + totalRevenue.toLocaleString(), color: '#D13438' },
    { title: 'Avg Order Value', value: orderCount > 0 ? 'KES ' + (totalRevenue / orderCount).toLocaleString() : 'KES 0', color: '#5C2D91' },
  ];

  return (
    <div>
      <div className="mb-4">
        <h1 className="text-2xl font-bold text-[#323130]">BI Dashboards</h1>
        <p className="text-sm text-[#605E5C]">Visual dashboards with KPIs</p>
      </div>

      <div className="grid grid-cols-4 gap-4 mb-6">
        {kpis.map((kpi, i) => (
          <div key={i} className="d365-card p-4">
            <p className="text-sm text-[#605E5C]">{kpi.title}</p>
            <p className="text-2xl font-bold mt-1" style={{ color: kpi.color }}>{kpi.value}</p>
          </div>
        ))}
      </div>

      {/* Simple bar chart using divs */}
      <div className="d365-card p-4">
        <h3 className="font-bold text-[#323130] mb-4">Revenue Overview</h3>
        <div className="flex items-end gap-2 h-40">
          {[40, 65, 45, 80, 60, 75, 90].map((height, i) => (
            <div key={i} className="flex-1 flex flex-col items-center gap-2">
              <div className="w-full bg-[#0078D4]" style={{ height: height + '%', opacity: 0.7 + (i * 0.05) }}></div>
              <span className="text-xs text-[#605E5C]">Day {i + 1}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
