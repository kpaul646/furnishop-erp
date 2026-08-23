import { useQuery } from '@tanstack/react-query';
import api from '../../../services/api';

export default function TaxManagementPage() {
  const { data: taxData } = useQuery({
    queryKey: ['tax-management'],
    queryFn: async () => {
      const res = await api.get('/extended/tax-management');
      return res.data.data.taxRecords || [];
    }
  });

  const totalVAT = (taxData || []).reduce((sum, inv) => sum + (parseFloat(inv.vat_amount) || 0), 0);

  return (
    <div>
      <div className="mb-4">
        <h1 className="text-2xl font-bold text-[#323130]">Tax Management</h1>
        <p className="text-sm text-[#605E5C]">Manage VAT, withholding tax, and tax returns</p>
      </div>

      <div className="d365-card p-4 mb-4">
        <p className="text-sm text-[#605E5C]">Total VAT Collected</p>
        <p className="text-2xl font-bold text-[#323130]">KES {totalVAT.toLocaleString()}</p>
      </div>

      <div className="d365-card overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr>
              <th className="px-3 py-2 text-left text-xs font-semibold text-[#605E5C] bg-[#F3F2F1] border-b border-[#E1DFDD]">Invoice Number</th>
              <th className="px-3 py-2 text-right text-xs font-semibold text-[#605E5C] bg-[#F3F2F1] border-b border-[#E1DFDD]">Total</th>
              <th className="px-3 py-2 text-right text-xs font-semibold text-[#605E5C] bg-[#F3F2F1] border-b border-[#E1DFDD]">VAT Amount</th>
              <th className="px-3 py-2 text-left text-xs font-semibold text-[#605E5C] bg-[#F3F2F1] border-b border-[#E1DFDD]">Date</th>
            </tr>
          </thead>
          <tbody>
            {taxData?.map((inv: any) => (
              <tr key={inv.id} className="hover:bg-[#EFF6FC]">
                <td className="px-3 py-2 text-sm">{inv.invoice_number}</td>
                <td className="px-3 py-2 text-sm text-right">{inv.total ? 'KES ' + inv.total.toLocaleString() : '—'}</td>
                <td className="px-3 py-2 text-sm text-right">{inv.vat_amount ? 'KES ' + inv.vat_amount.toLocaleString() : '—'}</td>
                <td className="px-3 py-2 text-sm">{new Date(inv.created_at).toLocaleDateString()}</td>
              </tr>
            ))}
            {(!taxData || taxData.length === 0) && (
              <tr><td colSpan={4} className="px-3 py-8 text-center text-sm text-[#605E5C]">No tax records yet</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
