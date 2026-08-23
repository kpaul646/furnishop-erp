import { Link } from 'react-router-dom';

export default function ProductCard({ product }) {
  const inStock = product.totalStock > 0 || product.inStock;

  return (
    <Link to={'/products/' + product.slug} className="group block bg-white rounded-3xl shadow-lg hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2 overflow-hidden">
      <div className="relative h-64 bg-gray-100 overflow-hidden">
        {product.images?.[0] ? (
          <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-amber-100 to-amber-200 text-6xl text-amber-400">S</div>
        )}
        
        {/* Stock Badge */}
        <div className="absolute top-4 right-4">
          {!inStock ? (
            <span className="bg-red-500 text-white px-4 py-2 rounded-full text-xs font-bold shadow-lg">Sold Out</span>
          ) : product.totalStock <= 5 && product.totalStock > 0 ? (
            <span className="bg-orange-500 text-white px-4 py-2 rounded-full text-xs font-bold shadow-lg animate-pulse">Only {product.totalStock} left</span>
          ) : (
            <span className="bg-green-500 text-white px-4 py-2 rounded-full text-xs font-bold shadow-lg">In Stock</span>
          )}
        </div>

        {/* Quick View Overlay */}
        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
          <span className="bg-white text-gray-900 px-6 py-3 rounded-xl font-bold text-sm transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
            Quick View
          </span>
        </div>
      </div>

      <div className="p-5">
        <p className="text-xs text-amber-600 font-semibold uppercase tracking-wider mb-1">{product.category_name || 'Furniture'}</p>
        <h3 className="font-bold text-gray-800 text-lg mb-2 group-hover:text-amber-700 transition line-clamp-1">{product.name}</h3>
        <div className="flex items-center gap-2 mb-3">
          {product.material && <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-full">{product.material}</span>}
          {product.color && <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-full">{product.color}</span>}
        </div>
        <div className="flex items-end justify-between">
          <div>
            <p className="text-2xl font-bold text-amber-700">KES {parseFloat(product.selling_price).toLocaleString()}</p>
            {product.dimensions && <p className="text-xs text-gray-400 mt-1">{product.dimensions}</p>}
          </div>
          <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center group-hover:bg-amber-700 transition-colors">
            <span className="text-amber-700 group-hover:text-white text-lg transition-colors">→</span>
          </div>
        </div>
      </div>
    </Link>
  );
}
