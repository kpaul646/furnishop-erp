import GenericCRUDPage from '../../../components/GenericCRUDPage';

export default function WorkOrdersPage() {
  return (
    <GenericCRUDPage
      title="Work Orders"
      description="Manage service and delivery tasks"
      apiEndpoint="/extended/work-orders"
      queryKey="work-orders"
      columns={[
        { key: 'work_order_number', label: 'Work Order No.' },
        { key: 'description', label: 'Description' },
        { key: 'status', label: 'Status' },
        { key: 'scheduled_date', label: 'Scheduled Date' },
      ]}
      fields={[
        { name: 'work_order_number', label: 'Work Order Number', required: true, placeholder: 'WO-001' },
        { name: 'description', label: 'Description', type: 'textarea', colSpan: true },
        { name: 'status', label: 'Status', type: 'select', options: [
          { value: 'scheduled', label: 'Scheduled' },
          { value: 'in_progress', label: 'In Progress' },
          { value: 'completed', label: 'Completed' },
        ]},
        { name: 'scheduled_date', label: 'Scheduled Date', type: 'date' },
      ]}
    />
  );
}
