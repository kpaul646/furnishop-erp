import GenericCRUDPage from '../../../components/GenericCRUDPage';

export default function CommissionsPage() {
  return (
    <GenericCRUDPage
      title="Commissions"
      description="Calculate and track sales staff commissions"
      apiEndpoint="/extended/commissions"
      queryKey="commissions"
      columns={[
        { key: 'amount', label: 'Amount', render: (v: any) => v ? 'KES ' + v.toLocaleString() : '—' },
        { key: 'status', label: 'Status' },
        { key: 'payment_date', label: 'Payment Date' },
      ]}
      fields={[
        { name: 'amount', label: 'Amount (KES)', type: 'number', required: true },
        { name: 'status', label: 'Status', type: 'select', options: [
          { value: 'pending', label: 'Pending' },
          { value: 'paid', label: 'Paid' },
        ]},
        { name: 'payment_date', label: 'Payment Date', type: 'date' },
      ]}
    />
  );
}
