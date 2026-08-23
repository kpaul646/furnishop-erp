import GenericCRUDPage from '../../../components/GenericCRUDPage';

export default function BudgetingPage() {
  return (
    <GenericCRUDPage
      title="Budgets"
      description="Create budgets and track variances"
      apiEndpoint="/finance/budgets"
      queryKey="budgets"
      columns={[
        { key: 'name', label: 'Budget Name' },
        { key: 'period', label: 'Period' },
        { key: 'amount', label: 'Amount', render: (v: any) => v ? 'KES ' + v.toLocaleString() : '—' },
        { key: 'start_date', label: 'Start Date' },
        { key: 'end_date', label: 'End Date' },
      ]}
      fields={[
        { name: 'name', label: 'Budget Name', required: true, placeholder: 'Annual Budget 2026' },
        { name: 'period', label: 'Period', type: 'select', options: [
          { value: 'monthly', label: 'Monthly' },
          { value: 'quarterly', label: 'Quarterly' },
          { value: 'annual', label: 'Annual' },
        ]},
        { name: 'amount', label: 'Amount (KES)', type: 'number', required: true },
        { name: 'startDate', label: 'Start Date', type: 'date' },
        { name: 'endDate', label: 'End Date', type: 'date' },
      ]}
    />
  );
}
