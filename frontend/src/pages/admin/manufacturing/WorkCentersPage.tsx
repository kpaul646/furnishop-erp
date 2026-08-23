import { useQuery } from '@tanstack/react-query';
import api from '../../../services/api';

export default function WorkCentersPage() {
  const { data: workCenters } = useQuery({
    queryKey: ['work-centers'],
    queryFn: async () => {
      const res = await api.get('/extended/work-centers');
      return res.data.data.workCenters || [];
    }
  });

  return (
    <div>
      <div className="mb-4">
        <h1 className="text-2xl font-bold text-[#323130]">Work Centers</h1>
        <p className="text-sm text-[#605E5C]">Manage production locations and capacity</p>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {workCenters?.map((center: any) => (
          <div key={center.id} className="d365-card p-4">
            <h3 className="font-bold text-[#323130]">{center.name}</h3>
            <p className="text-xs text-[#605E5C] mt-1">{center.address || 'No address'}</p>
            <p className="text-xs text-[#605E5C]">Phone: {center.phone || '—'}</p>
          </div>
        ))}
        {(!workCenters || workCenters.length === 0) && (
          <div className="col-span-3 text-center py-8 text-[#605E5C]">No work centers found. Add stores to use as work centers.</div>
        )}
      </div>
    </div>
  );
}
