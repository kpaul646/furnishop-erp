import GenericCRUDPage from '../../../components/GenericCRUDPage';

export default function FixedAssetsPage() {
  return (
    <GenericCRUDPage
      title="Fixed Assets"
      description="Track furniture assets, depreciation, and value"
      apiEndpoint="/finance/assets"
      queryKey="fixed-assets"
      columns={[
        { key: 'asset_number', label: 'Asset No.' },
        { key: 'name', label: 'Asset Name' },
        { key: 'cost', label: 'Cost', render: (v: any) => v ? 'KES ' + v.toLocaleString() : '—' },
        { key: 'purchase_date', label: 'Purchase Date' },
        { key: 'status', label: 'Status' },
      ]}
      fields={[
        { name: 'assetNumber', label: 'Asset Number', required: true, placeholder: 'AST-001' },
        { name: 'name', label: 'Asset Name', required: true, placeholder: 'Office Desk' },
        { name: 'cost', label: 'Cost (KES)', type: 'number', required: true },
        { name: 'purchaseDate', label: 'Purchase Date', type: 'date' },
        { name: 'usefulLifeYears', label: 'Useful Life (Years)', type: 'number', placeholder: '5' },
        { name: 'salvageValue', label: 'Salvage Value', type: 'number', placeholder: '0' },
      ]}
    />
  );
}
