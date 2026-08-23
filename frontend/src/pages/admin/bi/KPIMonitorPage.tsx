import { useQuery } from '@tanstack/react-query';
import api from '../../../services/api';

export default function KPIMonitorPage() {
  const { data: analytics } = useQuery({
    queryKey: ['analytics-kpi'],
    queryFn: async () => {
      const res = await api.get('/analytics/overview');
      return res.data.data || {};
    }
  });

  const kpiList = [
    { name: 'Sales Growth', target: '+15%', current: '+12%', status: 'on-track' },
    { name: 'Customer Satisfaction', target: '4.5/5', current: '4.2/5', status: 'on-track' },
    { name: 'Inventory Turnover', target: '6x', current: '5x', status: 'at-risk' },
    { name: 'Order Fulfillment Rate', target: '98%', current: '95%', status: 'at-risk' },
  ];

  return (
    <div>
      <div className="mb-4">
        <h1 className="text-2xl font-bold text-[#323130]">KPI Monitor</h1>
        <p className="text-sm text-[#605E5C]">Track key performance indicators</p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {kpiList.map((kpi, i) => (
          <div key={i} className="d365-card p-4">
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-bold text-[#323130]">{kpi.name}</h3>
              <span className="px-2 py-1 rounded text-xs font-semibold" style={{
                background: kpi.status === 'on-track' ? '#DFF6DD' : '#FFF4CE',
                color: kpi.status === 'on-track' ? '#107C10' : '#8A6D00'
              }}>
                {kpi.status === 'on-track' ? 'ON TRACK' : 'AT RISK'}
              </span>
            </div>
            <div className="flex items-center gap-4">
              <div>
                <p className="text-xs text-[#605E5C]">Current</p>
                <p className="text-lg font-bold text-[#323130]">{kpi.current}</p>
              </div>
              <div>
                <p className="text-xs text-[#605E5C]">Target</p>
                <p className="text-lg font-bold text-[#0078D4]">{kpi.target}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
