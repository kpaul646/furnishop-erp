import GenericCRUDPage from '../../../components/GenericCRUDPage';

export default function CasesPage() {
  return (
    <GenericCRUDPage
      title="Support Cases"
      description="Track customer issues and resolutions"
      apiEndpoint="/extended/cases"
      queryKey="cases"
      columns={[
        { key: 'case_number', label: 'Case No.' },
        { key: 'subject', label: 'Subject' },
        { key: 'priority', label: 'Priority' },
        { key: 'status', label: 'Status' },
      ]}
      fields={[
        { name: 'case_number', label: 'Case Number', required: true, placeholder: 'CASE-001' },
        { name: 'subject', label: 'Subject', required: true },
        { name: 'priority', label: 'Priority', type: 'select', options: [
          { value: 'low', label: 'Low' },
          { value: 'normal', label: 'Normal' },
          { value: 'high', label: 'High' },
          { value: 'urgent', label: 'Urgent' },
        ]},
        { name: 'description', label: 'Description', type: 'textarea', colSpan: true },
      ]}
    />
  );
}
