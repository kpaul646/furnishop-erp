import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../services/api';
import PremiumDataGrid from '../../components/PremiumDataGrid';
import { Package, Plus, AlertTriangle, Barcode, Pencil, Trash2 } from 'lucide-react';
import BarcodeGenerator from '../../components/BarcodeGenerator';

// Helper to get first image from array
function getProductImage(product: any): string {
  if (!product) return '';
  if (Array.isArray(product.images) && product.images.length > 0) {
    return product.images[0];
  }
  if (typeof product.images === 'string') {
    return product.images;
  }
  if (product.image_url) return product.image_url;
  return '';
}

export default function ProductsPage() {
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState<any>(null);
  const [barcodeProduct, setBarcodeProduct] = useState<any>(null);
  const [formData, setFormData] = useState({
    name: '',
    sku: '',
    categoryId: '',
    selling_price: '',
    cost_price: '',
    quantity: '',
    description: '',
    images: '',
    material: '',
    color: '',
  });

  const { data: productsData, isLoading } = useQuery({
    queryKey: ['products'],
    queryFn: async () => {
      const res = await api.get('/products');
      return res.data.products || [];
    }
  });

  const createProduct = useMutation({
    mutationFn: async (data: any) => {
      const res = await api.post('/products', data);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
      setShowForm(false);
      resetForm();
    }
  });

  const updateProduct = useMutation({
    mutationFn: async ({ id, data }: any) => {
      const res = await api.patch('/products/' + id, data);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
      setShowForm(false);
      setEditingProduct(null);
      resetForm();
    }
  });

  const deleteProduct = useMutation({
    mutationFn: async (id: string) => {
      const res = await api.delete('/products/' + id);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
    }
  });

  const resetForm = () => {
    setFormData({
      name: '',
      sku: '',
      categoryId: '',
      selling_price: '',
      cost_price: '',
      quantity: '',
      description: '',
      images: '',
      material: '',
      color: '',
    });
  };

  const handleEdit = (product: any) => {
    setEditingProduct(product);
    setFormData({
      name: product.name || '',
      sku: product.sku || '',
      categoryId: product.category_id || '',
      selling_price: product.selling_price || '',
      cost_price: product.cost_price || '',
      quantity: product.total_stock || '',
      description: product.description || '',
      images: getProductImage(product),
      material: product.material || '',
      color: product.color || '',
    });
    setShowForm(true);
  };

  const products = productsData || [];

  const columns = [
    {
      key: 'image',
      label: '',
      render: (_: any, row: any) => {
        const img = getProductImage(row);
        return img ? (
          <img src={img} alt={row.name} className="w-12 h-12 rounded-lg object-cover shadow-sm" />
        ) : (
          <div className="w-12 h-12 rounded-lg bg-slate-100 flex items-center justify-center">
            <Package size={16} className="text-slate-400" />
          </div>
        );
      }
    },
    { key: 'name', label: 'Product' },
    { key: 'sku', label: 'SKU' },
    { key: 'category_name', label: 'Category' },
    {
      key: 'selling_price',
      label: 'Price',
      render: (v: any) => v ? 'KES ' + parseFloat(v).toLocaleString() : '—'
    },
    {
      key: 'total_stock',
      label: 'Stock',
      render: (v: any) => (
        <span className={'px-2 py-0.5 rounded-full text-xs font-semibold ' + (parseInt(v) > 5 ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600')}>
          {v || 0}
        </span>
      )
    },
    {
      key: 'material',
      label: 'Material',
      render: (v: any) => v || '—'
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (_: any, row: any) => (
        <div className="flex gap-1">
          <button onClick={() => setBarcodeProduct(row)} className="p-1.5 rounded hover:bg-blue-50 text-blue-600" title="Barcode">
            <Barcode size={14} />
          </button>
          <button onClick={() => handleEdit(row)} className="p-1.5 rounded hover:bg-slate-100 text-slate-600" title="Edit">
            <Pencil size={14} />
          </button>
          <button onClick={() => { if (confirm('Delete this product?')) deleteProduct.mutate(row.id); }} className="p-1.5 rounded hover:bg-red-50 text-red-600" title="Delete">
            <Trash2 size={14} />
          </button>
        </div>
      )
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Products & Inventory</h1>
          <p className="text-sm text-slate-500">{products.length} products</p>
        </div>
        <button onClick={() => { setEditingProduct(null); resetForm(); setShowForm(true); }} className="btn-premium flex items-center gap-2 text-sm">
          <Plus size={16} /> Add Product
        </button>
      </div>

      <PremiumDataGrid
        title="Products"
        columns={columns}
        data={products}
        onAdd={() => { setEditingProduct(null); resetForm(); setShowForm(true); }}
      />

      {/* Add/Edit Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white rounded-2xl w-[600px] p-6 max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-bold text-slate-800 mb-5">
              {editingProduct ? 'Edit Product' : 'Add Product'}
            </h2>
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <label className="block text-xs font-semibold text-slate-600 mb-1">Product Name *</label>
                <input type="text" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">SKU *</label>
                <input type="text" value={formData.sku} onChange={(e) => setFormData({ ...formData, sku: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Price (KES) *</label>
                <input type="number" value={formData.selling_price} onChange={(e) => setFormData({ ...formData, selling_price: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Cost Price</label>
                <input type="number" value={formData.cost_price} onChange={(e) => setFormData({ ...formData, cost_price: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Stock Quantity</label>
                <input type="number" value={formData.quantity} onChange={(e) => setFormData({ ...formData, quantity: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Material</label>
                <input type="text" value={formData.material} onChange={(e) => setFormData({ ...formData, material: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Color</label>
                <input type="text" value={formData.color} onChange={(e) => setFormData({ ...formData, color: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
              </div>
              <div className="col-span-2">
                <label className="block text-xs font-semibold text-slate-600 mb-1">Image URL</label>
                <input type="text" value={formData.images} onChange={(e) => setFormData({ ...formData, images: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" placeholder="https://..." />
              </div>
              <div className="col-span-2">
                <label className="block text-xs font-semibold text-slate-600 mb-1">Description</label>
                <textarea value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" rows={2} />
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-5 pt-4 border-t border-slate-200">
              <button onClick={() => setShowForm(false)} className="px-4 py-2 text-sm text-slate-600 border border-slate-300 rounded-lg">Cancel</button>
              <button 
                onClick={() => editingProduct ? updateProduct.mutate({ id: editingProduct.id, data: formData }) : createProduct.mutate(formData)}
                disabled={!formData.name || !formData.sku || !formData.selling_price}
                className="btn-premium"
              >
                {editingProduct ? 'Update' : 'Create'}
              </button>
            </div>
          </div>
        </div>
      )}

      {barcodeProduct && (
        <BarcodeGenerator product={barcodeProduct} onClose={() => setBarcodeProduct(null)} />
      )}
    </div>
  );
}
