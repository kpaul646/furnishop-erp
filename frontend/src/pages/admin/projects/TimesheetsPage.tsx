import GenericCRUDPage from '../../../components/GenericCRUDPage';

export default function TimesheetsPage() {
  return (
    <GenericCRUDPage
      title="Timesheets"
      description="Log hours worked on projects"
      apiEndpoint="/extended/timesheets"
      queryKey="timesheets"
      columns={[
        { key: 'work_date', label: 'Date' },
        { key: 'hours', label: 'Hours' },
        { key: 'description', label: 'Description' },
      ]}
      fields={[
        { name: 'work_date', label: 'Date', type: 'date', required: true },
        { name: 'hours', label: 'Hours', type: 'number', required: true },
        { name: 'description', label: 'Description', type: 'textarea', colSpan: true },
      ]}
    />
  );
}
