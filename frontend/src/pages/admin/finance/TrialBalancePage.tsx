import { useQuery } from '@tanstack/react-query';
import api from '../../../services/api';

export default function TrialBalancePage() {
  const { data: trialBalance, isLoading } = useQuery({
    queryKey: ['trial-balance'],
    queryFn: async () => {
      const res = await api.get('/finance/trial-balance');
      return res.data.data.trialBalance || [];
    }
  });

  const totalDebit = (trialBalance || []).reduce((sum, row) => sum + row.debit, 0);
  const totalCredit = (trialBalance || []).reduce((sum, row) => sum + row.credit, 0);
  const isBalanced = Math.abs(totalDebit - totalCredit) < 0.01;

  return (
    <div>
      <div className="mb-4">
        <h1 className="text-2xl font-bold text-[#323130]">Trial Balance</h1>
        <p className="text-sm text-[#605E5C]">Verify that debits equal credits across all accounts</p>
      </div>

      {/* Balance Indicator */}
      <div className="d365-card p-4 mb-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-[#605E5C]">Total Debit</p>
            <p className="text-xl font-bold text-[#323130]">KES {totalDebit.toLocaleString()}</p>
          </div>
          <div>
            <p className="text-sm text-[#605E5C]">Total Credit</p>
            <p className="text-xl font-bold text-[#323130]">KES {totalCredit.toLocaleString()}</p>
          </div>
          <div className={isBalanced ? 'text-green-600' : 'text-red-600'}>
            <p className="text-sm font-semibold">{isBalanced ? '✓ Balanced' : '✗ Out of Balance'}</p>
            <p className="text-sm">Difference: KES {Math.abs(totalDebit - totalCredit).toLocaleString()}</p>
          </div>
        </div>
      </div>

      {/* Trial Balance Table */}
      <div className="d365-card overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr>
              <th className="px-3 py-2 text-left text-xs font-semibold text-[#605E5C] bg-[#F3F2F1] border-b border-[#E1DFDD]">Account Code</th>
              <th className="px-3 py-2 text-left text-xs font-semibold text-[#605E5C] bg-[#F3F2F1] border-b border-[#E1DFDD]">Account Name</th>
              <th className="px-3 py-2 text-right text-xs font-semibold text-[#605E5C] bg-[#F3F2F1] border-b border-[#E1DFDD]">Debit</th>
              <th className="px-3 py-2 text-right text-xs font-semibold text-[#605E5C] bg-[#F3F2F1] border-b border-[#E1DFDD]">Credit</th>
              <th className="px-3 py-2 text-right text-xs font-semibold text-[#605E5C] bg-[#F3F2F1] border-b border-[#E1DFDD]">Balance</th>
            </tr>
          </thead>
          <tbody>
            {trialBalance?.map((row: any, index: number) => (
              <tr key={index} className="hover:bg-[#EFF6FC]">
                <td className="px-3 py-2 text-sm">{row.account_code}</td>
                <td className="px-3 py-2 text-sm">{row.account_name}</td>
                <td className="px-3 py-2 text-sm text-right">{row.debit ? row.debit.toLocaleString() : '—'}</td>
                <td className="px-3 py-2 text-sm text-right">{row.credit ? row.credit.toLocaleString() : '—'}</td>
                <td className="px-3 py-2 text-sm text-right font-semibold">{row.balance ? row.balance.toLocaleString() : '—'}</td>
              </tr>
            ))}
            {(!trialBalance || trialBalance.length === 0) && (
              <tr>
                <td colSpan={5} className="px-3 py-8 text-center text-sm text-[#605E5C]">
                  No journal entries yet. Create entries in the General Ledger first.
                </td>
              </tr>
            )}
          </tbody>
          {trialBalance && trialBalance.length > 0 && (
            <tfoot>
              <tr className="bg-[#F3F2F1] font-bold">
                <td className="px-3 py-2 text-sm" colSpan={2}>TOTAL</td>
                <td className="px-3 py-2 text-sm text-right">{totalDebit.toLocaleString()}</td>
                <td className="px-3 py-2 text-sm text-right">{totalCredit.toLocaleString()}</td>
                <td className="px-3 py-2 text-sm text-right"></td>
              </tr>
            </tfoot>
          )}
        </table>
      </div>
    </div>
  );
}
