import GenericCRUDPage from '../../../components/GenericCRUDPage';

export default function OpportunitiesPage() {
  return (
    <GenericCRUDPage
      title="Opportunities"
      description="Track sales pipeline and deal stages"
      apiEndpoint="/sales/opportunities"
      queryKey="opportunities"
      columns={[
        { key: 'opportunity_number', label: 'Opp No.' },
        { key: 'name', label: 'Opportunity Name' },
        { key: 'stage', label: 'Stage' },
        { key: 'estimated_value', label: 'Value', render: (v: any) => v ? 'KES ' + v.toLocaleString() : '—' },
        { key: 'probability', label: 'Probability', render: (v: any) => v ? v + '%' : '—' },
        { key: 'expected_close_date', label: 'Expected Close' },
      ]}
      fields={[
        { name: 'opportunityNumber', label: 'Opportunity Number', required: true, placeholder: 'OPP-001' },
        { name: 'name', label: 'Opportunity Name', required: true, placeholder: 'Office Furniture Deal' },
        { name: 'stage', label: 'Stage', type: 'select', options: [
          { value: 'qualification', label: 'Qualification' },
          { value: 'proposal', label: 'Proposal' },
          { value: 'negotiation', label: 'Negotiation' },
          { value: 'won', label: 'Won' },
          { value: 'lost', label: 'Lost' },
        ]},
        { name: 'estimatedValue', label: 'Estimated Value (KES)', type: 'number' },
        { name: 'probability', label: 'Probability (%)', type: 'number', placeholder: '20' },
        { name: 'expectedCloseDate', label: 'Expected Close Date', type: 'date' },
      ]}
    />
  );
}
