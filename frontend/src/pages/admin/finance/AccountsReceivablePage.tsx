import GenericCRUDPage from '../../../components/GenericCRUDPage';

export default function AccountsReceivablePage() {
  return (
    <GenericCRUDPage
      title="Accounts Receivable"
      description="Track money customers owe you"
      apiEndpoint="/extended/accounts-receivable"
      queryKey="accounts-receivable"
      columns={[
        { key: 'email', label: 'Customer Email' },
        { key: 'phone', label: 'Phone' },
        { key: 'created_at', label: 'Customer Since' },
      ]}
      fields={[]}
    />
  );
}
