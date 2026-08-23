import GenericCRUDPage from '../../../components/GenericCRUDPage';

export default function BOMPage() {
  return (
    <GenericCRUDPage
      title="Bills of Materials"
      description="Define components needed for furniture production"
      apiEndpoint="/extended/bom"
      queryKey="bom"
      columns={[
        { key: 'bom_number', label: 'BOM Number' },
        { key: 'name', label: 'BOM Name' },
        { key: 'quantity_to_produce', label: 'Quantity to Produce' },
      ]}
      fields={[
        { name: 'bom_number', label: 'BOM Number', required: true, placeholder: 'BOM-001' },
        { name: 'name', label: 'BOM Name', required: true },
        { name: 'quantity_to_produce', label: 'Quantity to Produce', type: 'number' },
      ]}
    />
  );
}
