import { useState, useEffect, useRef } from 'react';
import toast, { Toaster } from 'react-hot-toast';
import api, { setAuthToken } from '../../services/api';

export default function ProductsAdminPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [loading, setLoading] = useState(false);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [uploadedImages, setUploadedImages] = useState([]);
  const fileInputRef = useRef(null);

  const emptyForm = {
    sku: '', name: '', description: '', categoryId: '',
    costPrice: '', sellingPrice: '', material: '', color: '',
    dimensions: '', unit: 'piece', isFeatured: false,
  };
  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) setAuthToken(token);
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [p, c] = await Promise.all([
        api.get('/products'),
        api.get('/products/categories'),
      ]);
      setProducts(p.data.products || []);
      setCategories(c.data.categories || []);
    } catch (err) {
      toast.error('Failed to load data');
    }
  };

  const handleImageSelect = (e) => {
    const files = Array.from(e.target.files);
    
    // Create previews
    const previews = files.map(f => URL.createObjectURL(f));
    setImagePreviews(prev => [...prev, ...previews]);
    
    // Convert to base64 for storage
    files.forEach(file => {
      const reader = new FileReader();
      reader.onload = (event) => {
        setUploadedImages(prev => [...prev, event.target.result]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (index) => {
    setImagePreviews(prev => prev.filter((_, i) => i !== index));
    setUploadedImages(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const productData = {
        ...form,
        costPrice: parseFloat(form.costPrice),
        sellingPrice: parseFloat(form.sellingPrice),
        images: uploadedImages,
        isFeatured: form.isFeatured,
      };

      if (editingProduct) {
        await api.patch('/products/' + editingProduct.id, productData);
        toast.success('Product updated!');
      } else {
        await api.post('/products', productData);
        toast.success('Product created!');
      }

      resetForm();
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to save');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (product) => {
    setEditingProduct(product);
    setForm({
      sku: product.sku || '',
      name: product.name || '',
      description: product.description || '',
      categoryId: product.category_id || '',
      costPrice: product.cost_price || '',
      sellingPrice: product.selling_price || '',
      material: product.material || '',
      color: product.color || '',
      dimensions: product.dimensions || '',
      unit: product.unit || 'piece',
      isFeatured: product.is_featured || false,
    });
    setImagePreviews(product.images || []);
    setUploadedImages(product.images || []);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this product?')) return;
    try {
      await api.delete('/products/' + id);
      toast.success('Product deleted');
      loadData();
    } catch (err) {
      toast.error('Failed to delete');
    }
  };

  const resetForm = () => {
    setForm(emptyForm);
    setImagePreviews([]);
    setUploadedImages([]);
    setEditingProduct(null);
    setShowForm(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const formatPrice = (price) => 'KES ' + parseFloat(price || 0).toLocaleString();

  return (
    <div>
      <Toaster position="top-right" />
      
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Products ({products.length})</h1>
        <button onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 bg-amber-700 text-white px-6 py-3 rounded-xl font-semibold hover:bg-amber-800 transition shadow-lg">
          + Add Product
        </button>
      </div>

      {/* Product Form */}
      {showForm && (
        <div className="bg-white rounded-2xl shadow-lg p-8 mb-8 border border-amber-200">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">
            {editingProduct ? 'Edit Product' : 'New Product'}
          </h2>
          
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Basic Info */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">SKU *</label>
                <input value={form.sku} onChange={e => setForm({...form, sku: e.target.value})}
                  className="w-full border rounded-xl px-4 py-3 focus:ring-2 focus:ring-amber-500 outline-none" required />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Product Name *</label>
                <input value={form.name} onChange={e => setForm({...form, name: e.target.value})}
                  className="w-full border rounded-xl px-4 py-3 focus:ring-2 focus:ring-amber-500 outline-none" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                <select value={form.categoryId} onChange={e => setForm({...form, categoryId: e.target.value})}
                  className="w-full border rounded-xl px-4 py-3 focus:ring-2 focus:ring-amber-500 outline-none">
                  <option value="">Select category</option>
                  {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Cost Price (KES) *</label>
                <input type="number" value={form.costPrice} onChange={e => setForm({...form, costPrice: e.target.value})}
                  className="w-full border rounded-xl px-4 py-3 focus:ring-2 focus:ring-amber-500 outline-none" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Selling Price (KES) *</label>
                <input type="number" value={form.sellingPrice} onChange={e => setForm({...form, sellingPrice: e.target.value})}
                  className="w-full border rounded-xl px-4 py-3 focus:ring-2 focus:ring-amber-500 outline-none" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Material</label>
                <input value={form.material} onChange={e => setForm({...form, material: e.target.value})}
                  className="w-full border rounded-xl px-4 py-3 focus:ring-2 focus:ring-amber-500 outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Color</label>
                <input value={form.color} onChange={e => setForm({...form, color: e.target.value})}
                  className="w-full border rounded-xl px-4 py-3 focus:ring-2 focus:ring-amber-500 outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Dimensions</label>
                <input value={form.dimensions} onChange={e => setForm({...form, dimensions: e.target.value})}
                  placeholder="200x150x85 cm" className="w-full border rounded-xl px-4 py-3 focus:ring-2 focus:ring-amber-500 outline-none" />
              </div>
              <div className="flex items-center gap-2">
                <input type="checkbox" id="featured" checked={form.isFeatured}
                  onChange={e => setForm({...form, isFeatured: e.target.checked})}
                  className="w-5 h-5 text-amber-600 rounded" />
                <label htmlFor="featured" className="text-sm font-medium text-gray-700">Featured Product</label>
              </div>
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})}
                rows={3} className="w-full border rounded-xl px-4 py-3 focus:ring-2 focus:ring-amber-500 outline-none" />
            </div>

            {/* Image Upload */}
            <div className="bg-gray-50 rounded-2xl p-6 border-2 border-dashed border-gray-300">
              <label className="block text-sm font-medium text-gray-700 mb-3">Product Images</label>
              
              <div className="flex items-center gap-4 mb-4">
                <button type="button" onClick={() => fileInputRef.current?.click()}
                  className="flex items-center gap-2 px-6 py-4 bg-white border-2 border-amber-400 rounded-xl hover:border-amber-600 hover:bg-amber-50 transition font-medium text-amber-700">
                  Choose Images
                </button>
                <input ref={fileInputRef} type="file" accept="image/*" multiple onChange={handleImageSelect} className="hidden" />
                <span className="text-sm text-gray-500">{imagePreviews.length} image(s) selected</span>
              </div>

              {/* Image Previews */}
              {imagePreviews.length > 0 && (
                <div className="flex gap-4 flex-wrap">
                  {imagePreviews.map((url, i) => (
                    <div key={i} className="relative w-32 h-32 rounded-xl overflow-hidden border-2 border-gray-200 group">
                      <img src={url} alt={'Preview ' + i} className="w-full h-full object-cover" />
                      <button type="button" onClick={() => removeImage(i)}
                        className="absolute top-2 right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center opacity-0 group-hover:opacity-100 transition text-sm">
                        X
                      </button>
                      <div className="absolute bottom-0 left-0 right-0 bg-black/50 text-white text-xs p-1 text-center">
                        Image {i + 1}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {imagePreviews.length === 0 && (
                <p className="text-gray-400 text-sm text-center py-4">
                  No images selected. Click "Choose Images" to upload product photos.
                </p>
              )}
            </div>

            {/* Submit Buttons */}
            <div className="flex gap-3 pt-4 border-t">
              <button type="submit" disabled={loading}
                className="bg-amber-700 text-white px-8 py-3 rounded-xl font-semibold hover:bg-amber-800 disabled:opacity-50 transition shadow-lg">
                {loading ? 'Saving...' : editingProduct ? 'Update Product' : 'Add Product'}
              </button>
              <button type="button" onClick={resetForm}
                className="bg-gray-200 text-gray-700 px-8 py-3 rounded-xl font-semibold hover:bg-gray-300 transition">
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Product Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {products.map(product => (
          <div key={product.id} className="bg-white rounded-2xl shadow-sm border hover:shadow-lg transition overflow-hidden">
            <div className="h-52 bg-gray-100 flex items-center justify-center relative">
              {product.images?.[0] ? (
                <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover" />
              ) : (
                <div className="text-center text-gray-300">
                  <div className="text-5xl mb-2">S</div>
                  <p className="text-sm">No image</p>
                </div>
              )}
              {product.is_featured && (
                <span className="absolute top-3 left-3 bg-amber-500 text-white px-3 py-1 rounded-full text-xs font-bold">Featured</span>
              )}
            </div>
            <div className="p-4">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <h3 className="font-bold text-gray-800">{product.name}</h3>
                  <p className="text-xs text-gray-400 font-mono">{product.sku}</p>
                </div>
                <span className="text-lg font-bold text-amber-700">{formatPrice(product.selling_price)}</span>
              </div>
              <div className="flex items-center gap-2 mb-3">
                {product.material && <span className="text-xs bg-gray-100 px-2 py-1 rounded-full">{product.material}</span>}
                {product.color && <span className="text-xs bg-gray-100 px-2 py-1 rounded-full">{product.color}</span>}
              </div>
              <div className="flex gap-2">
                <button onClick={() => handleEdit(product)}
                  className="flex-1 bg-blue-50 text-blue-700 px-3 py-2 rounded-lg text-sm font-medium hover:bg-blue-100 transition">
                  Edit
                </button>
                <button onClick={() => handleDelete(product.id)}
                  className="flex-1 bg-red-50 text-red-700 px-3 py-2 rounded-lg text-sm font-medium hover:bg-red-100 transition">
                  Delete
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {products.length === 0 && !showForm && (
        <div className="text-center py-20 text-gray-400">
          <div className="text-6xl mb-4">P</div>
          <p className="text-xl">No products yet. Click Add Product to get started.</p>
        </div>
      )}
    </div>
  );
}

