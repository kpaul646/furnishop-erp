import GenericCRUDPage from '../../../components/GenericCRUDPage';

export default function CashManagementPage() {
  return (
    <GenericCRUDPage
      title="Cash Management"
      description="Monitor cash flow and bank accounts"
      apiEndpoint="/extended/cash-management"
      queryKey="cash-management"
      columns={[
        { key: 'bank_name', label: 'Bank Name' },
        { key: 'account_number', label: 'Account Number' },
        { key: 'bank_balance', label: 'Bank Balance', render: (v: any) => v ? 'KES ' + v.toLocaleString() : '—' },
        { key: 'book_balance', label: 'Book Balance', render: (v: any) => v ? 'KES ' + v.toLocaleString() : '—' },
        { key: 'reconciliation_date', label: 'Reconciliation Date' },
      ]}
      fields={[
        { name: 'bank_name', label: 'Bank Name', required: true },
        { name: 'account_number', label: 'Account Number' },
        { name: 'bank_balance', label: 'Bank Balance', type: 'number' },
        { name: 'book_balance', label: 'Book Balance', type: 'number' },
        { name: 'reconciliation_date', label: 'Date', type: 'date' },
      ]}
    />
  );
}
