import { useQuery } from '@tanstack/react-query';
import api from '../../../services/api';

export default function PayslipsPage() {
  const { data: payslips } = useQuery({
    queryKey: ['payslips'],
    queryFn: async () => {
      const res = await api.get('/extended/payslips');
      return res.data.data.payslips || [];
    }
  });

  return (
    <div>
      <div className="mb-4">
        <h1 className="text-2xl font-bold text-[#323130]">Payslips</h1>
        <p className="text-sm text-[#605E5C]">Generate and distribute employee payslips</p>
      </div>

      <div className="d365-card overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr>
              <th className="px-3 py-2 text-left text-xs font-semibold text-[#605E5C] bg-[#F3F2F1] border-b border-[#E1DFDD]">Payslip No.</th>
              <th className="px-3 py-2 text-left text-xs font-semibold text-[#605E5C] bg-[#F3F2F1] border-b border-[#E1DFDD]">Employee</th>
              <th className="px-3 py-2 text-right text-xs font-semibold text-[#605E5C] bg-[#F3F2F1] border-b border-[#E1DFDD]">Basic Pay</th>
              <th className="px-3 py-2 text-right text-xs font-semibold text-[#605E5C] bg-[#F3F2F1] border-b border-[#E1DFDD]">Net Pay</th>
              <th className="px-3 py-2 text-left text-xs font-semibold text-[#605E5C] bg-[#F3F2F1] border-b border-[#E1DFDD]">Issue Date</th>
            </tr>
          </thead>
          <tbody>
            {payslips?.map((payslip: any) => (
              <tr key={payslip.id} className="hover:bg-[#EFF6FC]">
                <td className="px-3 py-2 text-sm">{payslip.payslip_number}</td>
                <td className="px-3 py-2 text-sm">{payslip.first_name} {payslip.last_name}</td>
                <td className="px-3 py-2 text-sm text-right">{payslip.basic_pay ? 'KES ' + payslip.basic_pay.toLocaleString() : '—'}</td>
                <td className="px-3 py-2 text-sm text-right font-semibold">{payslip.net_pay ? 'KES ' + payslip.net_pay.toLocaleString() : '—'}</td>
                <td className="px-3 py-2 text-sm">{payslip.issue_date}</td>
              </tr>
            ))}
            {(!payslips || payslips.length === 0) && (
              <tr><td colSpan={5} className="px-3 py-8 text-center text-sm text-[#605E5C]">No payslips yet. Generate payroll first.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
