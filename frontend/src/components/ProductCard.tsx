import { Link } from 'react-router-dom';
import { Package, Heart } from 'lucide-react';
import api from '../services/api';
import toast from 'react-hot-toast';

export default function ProductCard({ product, showWishlist = true }: { product: any; showWishlist?: boolean }) {
  const inStock = product.totalStock > 0 || product.inStock;

  const toggleWishlist = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      await api.post('/wishlist', { productId: product.id });
      toast.success('Added to wishlist!');
    } catch {
      // Already in wishlist, remove it
      try {
        await api.delete('/wishlist/' + product.id);
        toast.success('Removed from wishlist');
      } catch {
        toast.error('Please sign in');
      }
    }
  };

  return (
    <Link to={'/shop/products/' + product.slug} className="group block">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
        <div className="relative h-52 bg-gray-100 overflow-hidden">
          {product.images?.[0] ? (
            <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-amber-50 to-amber-100">
              <Package size={40} className="text-amber-300" />
            </div>
          )}
          
          {showWishlist && (
            <button onClick={toggleWishlist} className="absolute top-3 left-3 w-8 h-8 rounded-full bg-white/80 backdrop-blur-sm flex items-center justify-center hover:bg-red-50 hover:text-red-500 transition-colors shadow-sm">
              <Heart size={16} />
            </button>
          )}

          <div className="absolute top-3 right-3">
            {!inStock ? (
              <span className="bg-red-500 text-white px-2.5 py-1 rounded-full text-xs font-bold">Sold Out</span>
            ) : product.totalStock <= 5 && product.totalStock > 0 ? (
              <span className="bg-orange-500 text-white px-2.5 py-1 rounded-full text-xs font-bold">Only {product.totalStock} left</span>
            ) : null}
          </div>
        </div>

        <div className="p-4">
          <p className="text-xs text-amber-600 font-bold uppercase tracking-wider mb-1">{product.category_name || 'Furniture'}</p>
          <h3 className="font-bold text-gray-800 text-sm line-clamp-1 group-hover:text-amber-700 transition-colors">{product.name}</h3>
          <div className="flex items-center gap-2 mt-2 flex-wrap">
            {product.material && <span className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">{product.material}</span>}
            {product.color && <span className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">{product.color}</span>}
          </div>
          <div className="flex items-end justify-between mt-3">
            <p className="text-lg font-black text-amber-700">KES {parseFloat(product.selling_price).toLocaleString()}</p>
            {inStock && <span className="text-xs text-green-600 font-medium">In Stock</span>}
          </div>
        </div>
      </div>
    </Link>
  );
}
