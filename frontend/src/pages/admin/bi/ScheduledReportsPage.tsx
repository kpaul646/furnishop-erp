import GenericCRUDPage from '../../../components/GenericCRUDPage';

export default function ScheduledReportsPage() {
  return (
    <GenericCRUDPage
      title="Scheduled Reports"
      description="Automatically email reports on schedule"
      apiEndpoint="/extended/scheduled-reports"
      queryKey="scheduled-reports"
      columns={[
        { key: 'name', label: 'Report Name' },
        { key: 'type', label: 'Type' },
      ]}
      fields={[
        { name: 'name', label: 'Report Name', required: true },
        { name: 'type', label: 'Type', type: 'select', options: [
          { value: 'daily', label: 'Daily' },
          { value: 'weekly', label: 'Weekly' },
          { value: 'monthly', label: 'Monthly' },
        ]},
      ]}
    />
  );
}
