import GenericCRUDPage from '../../../components/GenericCRUDPage';

export default function CampaignsPage() {
  return (
    <GenericCRUDPage
      title="Campaigns"
      description="Plan and track marketing campaigns"
      apiEndpoint="/sales/campaigns"
      queryKey="campaigns"
      columns={[
        { key: 'name', label: 'Campaign Name' },
        { key: 'type', label: 'Type' },
        { key: 'start_date', label: 'Start Date' },
        { key: 'end_date', label: 'End Date' },
        { key: 'budget', label: 'Budget', render: (v: any) => v ? 'KES ' + v.toLocaleString() : '—' },
        { key: 'status', label: 'Status' },
      ]}
      fields={[
        { name: 'name', label: 'Campaign Name', required: true },
        { name: 'type', label: 'Type', type: 'select', options: [
          { value: 'email', label: 'Email' },
          { value: 'social_media', label: 'Social Media' },
          { value: 'sms', label: 'SMS' },
          { value: 'print', label: 'Print' },
        ]},
        { name: 'startDate', label: 'Start Date', type: 'date' },
        { name: 'endDate', label: 'End Date', type: 'date' },
        { name: 'budget', label: 'Budget (KES)', type: 'number' },
        { name: 'description', label: 'Description', type: 'textarea', colSpan: true },
      ]}
    />
  );
}
