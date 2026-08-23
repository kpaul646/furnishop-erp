import GenericCRUDPage from '../../../components/GenericCRUDPage';

export default function ProductionOrdersPage() {
  return (
    <GenericCRUDPage
      title="Production Orders"
      description="Create and track manufacturing orders"
      apiEndpoint="/extended/production-orders"
      queryKey="production-orders"
      columns={[
        { key: 'production_number', label: 'Production No.' },
        { key: 'quantity', label: 'Quantity' },
        { key: 'status', label: 'Status' },
        { key: 'start_date', label: 'Start Date' },
        { key: 'completion_date', label: 'Completion Date' },
      ]}
      fields={[
        { name: 'production_number', label: 'Production Number', required: true, placeholder: 'PROD-001' },
        { name: 'quantity', label: 'Quantity', type: 'number', required: true },
        { name: 'status', label: 'Status', type: 'select', options: [
          { value: 'planned', label: 'Planned' },
          { value: 'in_progress', label: 'In Progress' },
          { value: 'completed', label: 'Completed' },
        ]},
        { name: 'start_date', label: 'Start Date', type: 'date' },
        { name: 'completion_date', label: 'Completion Date', type: 'date' },
      ]}
    />
  );
}
