import { useState } from 'react';
import { X, Save } from 'lucide-react';
import api from '../services/api';
import toast from 'react-hot-toast';

interface ProductEditModalProps {
  product: any;
  onClose: () => void;
  onSaved: () => void;
}

export default function ProductEditModal({ product, onClose, onSaved }: ProductEditModalProps) {
  const [form, setForm] = useState({
    name: product.name || '',
    sku: product.sku || '',
    description: product.description || '',
    selling_price: product.selling_price || '',
    cost_price: product.cost_price || '',
    material: product.material || '',
    color: product.color || '',
    dimensions: product.dimensions || '',
    brand: product.brand || '',
    barcode: product.barcode || '',
    weight_kg: product.weight_kg || '',
    warranty_months: product.warranty_months || '',
    is_featured: product.is_featured || false,
    is_active: product.is_active !== false,
  });
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.patch('/products/' + product.id, form);
      toast.success('Product updated!');
      onSaved();
      onClose();
    } catch (err: any) {
      toast.error(err.response?.data?.error?.message || 'Failed');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-bold text-gray-800">Edit Product</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X size={24} /></button>
        </div>
        <div className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div><label className="block text-xs font-medium text-gray-500 mb-1">Name *</label><input value={form.name} onChange={e => setForm({...form, name: e.target.value})} className="w-full border rounded-lg px-3 py-2 text-sm" /></div>
            <div><label className="block text-xs font-medium text-gray-500 mb-1">SKU *</label><input value={form.sku} onChange={e => setForm({...form, sku: e.target.value})} className="w-full border rounded-lg px-3 py-2 text-sm" /></div>
            <div><label className="block text-xs font-medium text-gray-500 mb-1">Sell Price</label><input type="number" value={form.selling_price} onChange={e => setForm({...form, selling_price: e.target.value})} className="w-full border rounded-lg px-3 py-2 text-sm" /></div>
            <div><label className="block text-xs font-medium text-gray-500 mb-1">Cost Price</label><input type="number" value={form.cost_price} onChange={e => setForm({...form, cost_price: e.target.value})} className="w-full border rounded-lg px-3 py-2 text-sm" /></div>
            <div><label className="block text-xs font-medium text-gray-500 mb-1">Material</label><input value={form.material} onChange={e => setForm({...form, material: e.target.value})} className="w-full border rounded-lg px-3 py-2 text-sm" /></div>
            <div><label className="block text-xs font-medium text-gray-500 mb-1">Color</label><input value={form.color} onChange={e => setForm({...form, color: e.target.value})} className="w-full border rounded-lg px-3 py-2 text-sm" /></div>
            <div><label className="block text-xs font-medium text-gray-500 mb-1">Brand</label><input value={form.brand} onChange={e => setForm({...form, brand: e.target.value})} className="w-full border rounded-lg px-3 py-2 text-sm" /></div>
            <div><label className="block text-xs font-medium text-gray-500 mb-1">Barcode</label><input value={form.barcode} onChange={e => setForm({...form, barcode: e.target.value})} className="w-full border rounded-lg px-3 py-2 text-sm" /></div>
            <div className="col-span-2"><label className="block text-xs font-medium text-gray-500 mb-1">Description</label><textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})} className="w-full border rounded-lg px-3 py-2 text-sm" rows={3} /></div>
          </div>
        </div>
        <div className="flex justify-end gap-3 p-6 border-t bg-gray-50">
          <button onClick={onClose} className="px-6 py-2.5 rounded-xl text-gray-700 bg-white border">Cancel</button>
          <button onClick={handleSave} disabled={saving} className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-amber-700 text-white hover:bg-amber-800 disabled:opacity-50">
            <Save size={16} /> {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </div>
    </div>
  );
}
