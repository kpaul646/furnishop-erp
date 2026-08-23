export default function Logo({ size = 'md', white = false }) {
  const sizes = { sm: 'text-2xl', md: 'text-4xl', lg: 'text-6xl' };
  const colorClass = white ? 'text-white' : 'text-amber-700';
  
  return (
    <div className="flex items-center gap-2">
      <svg width={size === 'sm' ? 32 : size === 'md' ? 48 : 72} height={size === 'sm' ? 32 : size === 'md' ? 48 : 72} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
        {/* Chair Body */}
        <rect x="20" y="45" width="60" height="40" rx="6" fill="url(#chairGrad)" />
        {/* Chair Back */}
        <rect x="20" y="15" width="12" height="35" rx="4" fill="url(#chairGrad2)" />
        <rect x="68" y="15" width="12" height="35" rx="4" fill="url(#chairGrad2)" />
        <rect x="25" y="15" width="50" height="12" rx="4" fill="url(#chairGrad3)" />
        {/* Seat cushion */}
        <rect x="22" y="42" width="56" height="8" rx="4" fill="url(#cushionGrad)" />
        {/* Legs */}
        <rect x="26" y="82" width="8" height="14" rx="3" fill="#8B6914" />
        <rect x="66" y="82" width="8" height="14" rx="3" fill="#8B6914" />
        {/* Armrests */}
        <rect x="16" y="48" width="10" height="6" rx="3" fill="#D4A853" />
        <rect x="74" y="48" width="10" height="6" rx="3" fill="#D4A853" />
        
        <defs>
          <linearGradient id="chairGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#D4A853" />
            <stop offset="100%" stopColor="#8B6914" />
          </linearGradient>
          <linearGradient id="chairGrad2" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#B8860B" />
            <stop offset="100%" stopColor="#8B6914" />
          </linearGradient>
          <linearGradient id="chairGrad3" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#DAA520" />
            <stop offset="100%" stopColor="#B8860B" />
          </linearGradient>
          <linearGradient id="cushionGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#F5DEB3" />
            <stop offset="100%" stopColor="#D4A853" />
          </linearGradient>
        </defs>
      </svg>
      
      <div>
        <h1 className={sizes[size] + ' font-extrabold leading-none ' + colorClass}>
          Furni<span className="text-amber-500">Shop</span>
        </h1>
        <p className={'text-[10px] tracking-widest uppercase -mt-1 ' + (white ? 'text-amber-300' : 'text-amber-600')}>
          Quality Furniture
        </p>
      </div>
    </div>
  );
}
