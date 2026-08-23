import GenericCRUDPage from '../../../components/GenericCRUDPage';

export default function ProjectsPage() {
  return (
    <GenericCRUDPage
      title="Projects"
      description="Track projects from start to finish"
      apiEndpoint="/extended/projects"
      queryKey="projects"
      columns={[
        { key: 'project_number', label: 'Project No.' },
        { key: 'name', label: 'Project Name' },
        { key: 'status', label: 'Status' },
        { key: 'budget', label: 'Budget', render: (v: any) => v ? 'KES ' + v.toLocaleString() : '—' },
        { key: 'start_date', label: 'Start Date' },
        { key: 'end_date', label: 'End Date' },
      ]}
      fields={[
        { name: 'project_number', label: 'Project Number', required: true, placeholder: 'PRJ-001' },
        { name: 'name', label: 'Project Name', required: true },
        { name: 'status', label: 'Status', type: 'select', options: [
          { value: 'planned', label: 'Planned' },
          { value: 'in_progress', label: 'In Progress' },
          { value: 'completed', label: 'Completed' },
          { value: 'on_hold', label: 'On Hold' },
        ]},
        { name: 'budget', label: 'Budget (KES)', type: 'number' },
        { name: 'start_date', label: 'Start Date', type: 'date' },
        { name: 'end_date', label: 'End Date', type: 'date' },
        { name: 'description', label: 'Description', type: 'textarea', colSpan: true },
      ]}
    />
  );
}
