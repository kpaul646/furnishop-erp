import GenericCRUDPage from '../../../components/GenericCRUDPage';

export default function LeaveManagementPage() {
  return (
    <GenericCRUDPage
      title="Leave Management"
      description="Manage leave requests and approvals"
      apiEndpoint="/extended/leave-requests"
      queryKey="leave-requests"
      columns={[
        { key: 'first_name', label: 'First Name' },
        { key: 'last_name', label: 'Last Name' },
        { key: 'leave_type', label: 'Leave Type' },
        { key: 'start_date', label: 'Start Date' },
        { key: 'end_date', label: 'End Date' },
        { key: 'status', label: 'Status' },
      ]}
      fields={[
        { name: 'start_date', label: 'Start Date', type: 'date', required: true },
        { name: 'end_date', label: 'End Date', type: 'date', required: true },
        { name: 'reason', label: 'Reason', type: 'textarea', colSpan: true },
      ]}
    />
  );
}
