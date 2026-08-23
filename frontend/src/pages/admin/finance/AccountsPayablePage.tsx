import GenericCRUDPage from '../../../components/GenericCRUDPage';

export default function AccountsPayablePage() {
  return (
    <GenericCRUDPage
      title="Accounts Payable"
      description="Track money you owe to suppliers"
      apiEndpoint="/extended/accounts-payable"
      queryKey="accounts-payable"
      columns={[
        { key: 'name', label: 'Supplier Name' },
        { key: 'email', label: 'Email' },
        { key: 'phone', label: 'Phone' },
        { key: 'created_at', label: 'Date Added' },
      ]}
      fields={[
        { name: 'name', label: 'Supplier Name', required: true },
        { name: 'email', label: 'Email', type: 'email' },
        { name: 'phone', label: 'Phone' },
      ]}
    />
  );
}
