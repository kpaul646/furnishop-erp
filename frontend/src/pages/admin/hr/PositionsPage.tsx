import GenericCRUDPage from '../../../components/GenericCRUDPage';

export default function PositionsPage() {
  return (
    <GenericCRUDPage
      title="Positions"
      description="Define job positions and reporting structure"
      apiEndpoint="/extended/positions"
      queryKey="positions"
      columns={[
        { key: 'title', label: 'Position Title' },
      ]}
      fields={[
        { name: 'title', label: 'Position Title', required: true },
      ]}
    />
  );
}
