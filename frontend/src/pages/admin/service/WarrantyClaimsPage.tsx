import { useQuery } from '@tanstack/react-query';
import api from '../../../services/api';

export default function WarrantyClaimsPage() {
  const { data: claims } = useQuery({
    queryKey: ['warranty-claims'],
    queryFn: async () => {
      const res = await api.get('/extended/warranty-claims');
      return res.data.data.claims || [];
    }
  });

  return (
    <div>
      <div className="mb-4">
        <h1 className="text-2xl font-bold text-[#323130]">Warranty Claims</h1>
        <p className="text-sm text-[#605E5C]">Process warranty requests and replacements</p>
      </div>

      <div className="d365-card overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr>
              <th className="px-3 py-2 text-left text-xs font-semibold text-[#605E5C] bg-[#F3F2F1] border-b border-[#E1DFDD]">Order Number</th>
              <th className="px-3 py-2 text-left text-xs font-semibold text-[#605E5C] bg-[#F3F2F1] border-b border-[#E1DFDD]">Status</th>
              <th className="px-3 py-2 text-right text-xs font-semibold text-[#605E5C] bg-[#F3F2F1] border-b border-[#E1DFDD]">Total</th>
              <th className="px-3 py-2 text-left text-xs font-semibold text-[#605E5C] bg-[#F3F2F1] border-b border-[#E1DFDD]">Warranty Expiry</th>
            </tr>
          </thead>
          <tbody>
            {claims?.map((claim: any) => (
              <tr key={claim.id} className="hover:bg-[#EFF6FC]">
                <td className="px-3 py-2 text-sm">{claim.order_number}</td>
                <td className="px-3 py-2 text-sm">{claim.status}</td>
                <td className="px-3 py-2 text-sm text-right">{claim.total ? 'KES ' + claim.total.toLocaleString() : '—'}</td>
                <td className="px-3 py-2 text-sm">{claim.warranty_expiry || '—'}</td>
              </tr>
            ))}
            {(!claims || claims.length === 0) && (
              <tr><td colSpan={4} className="px-3 py-8 text-center text-sm text-[#605E5C]">No warranty claims found</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
