import GenericCRUDPage from '../../../components/GenericCRUDPage';

export default function AttendancePage() {
  return (
    <GenericCRUDPage
      title="Attendance"
      description="Track clock-in/out and work hours"
      apiEndpoint="/hr/attendance"
      queryKey="attendance"
      columns={[
        { key: 'employee_number', label: 'Employee No.' },
        { key: 'first_name', label: 'First Name' },
        { key: 'last_name', label: 'Last Name' },
        { key: 'work_date', label: 'Date' },
        { key: 'clock_in', label: 'Clock In' },
        { key: 'clock_out', label: 'Clock Out' },
        { key: 'status', label: 'Status' },
      ]}
      fields={[
        { name: 'employeeId', label: 'Employee', type: 'select', required: true, options: [] },
        { name: 'workDate', label: 'Date', type: 'date' },
        { name: 'clockIn', label: 'Clock In', placeholder: '08:00:00' },
        { name: 'clockOut', label: 'Clock Out', placeholder: '17:00:00' },
      ]}
    />
  );
}
