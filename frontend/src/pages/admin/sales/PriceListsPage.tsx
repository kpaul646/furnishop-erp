import GenericCRUDPage from '../../../components/GenericCRUDPage';

export default function PriceListsPage() {
  return (
    <GenericCRUDPage
      title="Price Lists"
      description="Create tiered pricing for different customer groups"
      apiEndpoint="/extended/price-lists"
      queryKey="price-lists"
      columns={[
        { key: 'name', label: 'Price List Name' },
        { key: 'currency', label: 'Currency' },
        { key: 'is_active', label: 'Active', render: (v: any) => v ? 'Yes' : 'No' },
      ]}
      fields={[
        { name: 'name', label: 'Price List Name', required: true },
        { name: 'currency', label: 'Currency', type: 'select', options: [
          { value: 'KES', label: 'KES - Kenyan Shilling' },
          { value: 'USD', label: 'USD - US Dollar' },
          { value: 'EUR', label: 'EUR - Euro' },
        ]},
      ]}
    />
  );
}
