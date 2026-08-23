import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getProductBySlug } from '../services/api';
import BackButton from '../components/BackButton';
import CheckoutPage from '../components/CheckoutPage';

export default function ProductDetailPage() {
  const { slug } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showCheckout, setShowCheckout] = useState(false);
  const [selectedImage, setSelectedImage] = useState(0);

  useEffect(() => {
    setLoading(true);
    getProductBySlug(slug).then(res => setProduct(res.data.product)).catch(() => {}).finally(() => setLoading(false));
  }, [slug]);

  if (loading) return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="grid md:grid-cols-2 gap-8 animate-pulse">
        <div className="h-96 bg-gray-200 rounded-3xl" />
        <div className="space-y-4">
          <div className="h-6 bg-gray-200 rounded w-1/4" />
          <div className="h-8 bg-gray-200 rounded w-3/4" />
          <div className="h-10 bg-gray-200 rounded w-1/3" />
          <div className="h-24 bg-gray-200 rounded" />
        </div>
      </div>
    </div>
  );

  if (!product) return <div className="text-center py-20 text-gray-500"><p className="text-6xl mb-4">S</p><p className="text-xl">Product not found</p></div>;

  const inStock = product.inStock;

  return (
    <div className="bg-gray-50 min-h-screen">
      {/* Breadcrumb */}
      <div className="max-w-7xl mx-auto px-4 py-4">
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <Link to="/" className="hover:text-amber-700">Home</Link>
          <span>/</span>
          <Link to="/products" className="hover:text-amber-700">Products</Link>
          <span>/</span>
          <span className="text-gray-900 font-medium">{product.name}</span>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="bg-white rounded-3xl shadow-xl overflow-hidden">
          <div className="grid md:grid-cols-2">
            {/* Image Gallery */}
            <div className="relative">
              <div className="h-[500px] bg-gray-100 flex items-center justify-center overflow-hidden">
                {product.images?.[selectedImage] ? (
                  <img src={product.images[selectedImage]} alt={product.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="text-9xl text-gray-300">S</div>
                )}
              </div>
              {product.images?.length > 1 && (
                <div className="flex gap-3 p-4">
                  {product.images.map((img, i) => (
                    <button key={i} onClick={() => setSelectedImage(i)}
                      className={'w-20 h-20 rounded-xl overflow-hidden border-2 transition ' + (i === selectedImage ? 'border-amber-500 shadow-lg' : 'border-gray-200 hover:border-amber-300')}>
                      <img src={img} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Product Info */}
            <div className="p-8 md:p-12 flex flex-col justify-center">
              <p className="text-amber-600 font-semibold uppercase tracking-widest text-sm mb-2">{product.category_name}</p>
              <h1 className="text-4xl font-bold text-gray-900 mb-4">{product.name}</h1>
              
              <div className="flex items-baseline gap-3 mb-6">
                <p className="text-5xl font-bold text-amber-700">KES {parseFloat(product.selling_price).toLocaleString()}</p>
                <p className="text-gray-400 text-sm">SKU: {product.sku}</p>
              </div>

              {/* Stock Status */}
              <div className="mb-6">
                {inStock ? (
                  <div className="flex items-center gap-3 bg-green-50 border border-green-200 rounded-2xl p-4">
                    <div className="w-12 h-12 rounded-full bg-green-500 flex items-center justify-center text-white text-xl font-bold">S</div>
                    <div>
                      <p className="text-green-700 font-bold text-lg">In Stock</p>
                      <p className="text-green-600 text-sm">{product.totalStock} units available</p>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center gap-3 bg-red-50 border border-red-200 rounded-2xl p-4">
                    <div className="w-12 h-12 rounded-full bg-red-500 flex items-center justify-center text-white text-xl font-bold">X</div>
                    <div>
                      <p className="text-red-700 font-bold text-lg">Sold Out</p>
                      <p className="text-red-600 text-sm">Check back soon for restock</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Specs */}
              <div className="grid grid-cols-2 gap-4 mb-8">
                {product.material && (
                  <div className="bg-gray-50 rounded-2xl p-4">
                    <p className="text-xs text-gray-500 uppercase tracking-wider">Material</p>
                    <p className="font-bold text-gray-800">{product.material}</p>
                  </div>
                )}
                {product.color && (
                  <div className="bg-gray-50 rounded-2xl p-4">
                    <p className="text-xs text-gray-500 uppercase tracking-wider">Color</p>
                    <p className="font-bold text-gray-800">{product.color}</p>
                  </div>
                )}
                {product.dimensions && (
                  <div className="bg-gray-50 rounded-2xl p-4">
                    <p className="text-xs text-gray-500 uppercase tracking-wider">Dimensions</p>
                    <p className="font-bold text-gray-800">{product.dimensions}</p>
                  </div>
                )}
                {product.unit && (
                  <div className="bg-gray-50 rounded-2xl p-4">
                    <p className="text-xs text-gray-500 uppercase tracking-wider">Unit</p>
                    <p className="font-bold text-gray-800">{product.unit}</p>
                  </div>
                )}
              </div>

              {product.description && (
                <div className="mb-8">
                  <h3 className="font-bold text-gray-800 mb-2">Description</h3>
                  <p className="text-gray-600 leading-relaxed">{product.description}</p>
                </div>
              )}

              <button
                onClick={() => setShowCheckout(true)}
                disabled={!inStock}
                className="w-full py-5 rounded-2xl font-bold text-xl transition-all transform hover:scale-[1.02] text-white shadow-2xl disabled:cursor-not-allowed"
                style={{ 
                  backgroundColor: inStock ? '#b45309' : '#9ca3af',
                  boxShadow: inStock ? '0 20px 40px rgba(180, 83, 9, 0.3)' : 'none'
                }}>
                {inStock ? 'Order Now' : 'Out of Stock'}
              </button>

              {/* Delivery Info */}
              <div className="mt-6 grid grid-cols-3 gap-3 text-center text-sm text-gray-500">
                <div className="bg-gray-50 rounded-xl p-3">
                  <p className="font-bold text-gray-700">Free Delivery</p>
                  <p>Nairobi</p>
                </div>
                <div className="bg-gray-50 rounded-xl p-3">
                  <p className="font-bold text-gray-700">24-48 Hours</p>
                  <p>Dispatch</p>
                </div>
                <div className="bg-gray-50 rounded-xl p-3">
                  <p className="font-bold text-gray-700">Easy Returns</p>
                  <p>7 Days</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {showCheckout && <CheckoutPage product={product} onClose={() => setShowCheckout(false)} />}
    </div>
  );
}



