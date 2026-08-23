import GenericCRUDPage from '../../../components/GenericCRUDPage';

export default function ProjectTasksPage() {
  return (
    <GenericCRUDPage
      title="Project Tasks"
      description="Break down projects into tasks"
      apiEndpoint="/extended/project-tasks"
      queryKey="project-tasks"
      columns={[
        { key: 'name', label: 'Task Name' },
        { key: 'status', label: 'Status' },
        { key: 'due_date', label: 'Due Date' },
        { key: 'completion_percentage', label: 'Completion', render: (v: any) => v ? v + '%' : '0%' },
      ]}
      fields={[
        { name: 'name', label: 'Task Name', required: true },
        { name: 'status', label: 'Status', type: 'select', options: [
          { value: 'todo', label: 'To Do' },
          { value: 'in_progress', label: 'In Progress' },
          { value: 'completed', label: 'Completed' },
        ]},
        { name: 'due_date', label: 'Due Date', type: 'date' },
        { name: 'completion_percentage', label: 'Completion (%)', type: 'number' },
      ]}
    />
  );
}
