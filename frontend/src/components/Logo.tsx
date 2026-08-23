export default function Logo({ size = 'md', white = false, showText = true }: { size?: 'sm' | 'md' | 'lg' | 'xl'; white?: boolean; showText?: boolean }) {
  const sizes = { sm: 32, md: 48, lg: 72, xl: 120 };
  const px = sizes[size];
  const textSize = { sm: 'text-lg', md: 'text-2xl', lg: 'text-4xl', xl: 'text-6xl' };
  const subSize = { sm: 'text-[6px]', md: 'text-[8px]', lg: 'text-xs', xl: 'text-sm' };

  return (
    <div className="flex items-center gap-2">
      <svg width={px} height={px} viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="woodGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#D4A853" />
            <stop offset="50%" stopColor="#B8860B" />
            <stop offset="100%" stopColor="#8B6914" />
          </linearGradient>
          <linearGradient id="cushionGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#F5DEB3" />
            <stop offset="100%" stopColor="#D4A853" />
          </linearGradient>
          <linearGradient id="legGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#8B6914" />
            <stop offset="100%" stopColor="#654321" />
          </linearGradient>
          <filter id="shadow" x="-10%" y="-10%" width="130%" height="130%">
            <feDropShadow dx="0" dy="4" stdDeviation="4" floodColor="#00000030"/>
          </filter>
        </defs>
        
        {/* Chair Back Frame */}
        <rect x="35" y="20" width="18" height="70" rx="6" fill="url(#woodGrad)" filter="url(#shadow)" />
        <rect x="147" y="20" width="18" height="70" rx="6" fill="url(#woodGrad)" filter="url(#shadow)" />
        
        {/* Chair Back Top Rail */}
        <rect x="35" y="16" width="130" height="20" rx="8" fill="url(#woodGrad)" filter="url(#shadow)" />
        
        {/* Chair Back Slats */}
        <rect x="60" y="40" width="8" height="50" rx="3" fill="url(#woodGrad)" />
        <rect x="80" y="40" width="8" height="50" rx="3" fill="url(#woodGrad)" />
        <rect x="100" y="40" width="8" height="50" rx="3" fill="url(#woodGrad)" />
        <rect x="120" y="40" width="8" height="50" rx="3" fill="url(#woodGrad)" />
        
        {/* Seat Cushion */}
        <rect x="30" y="85" width="140" height="25" rx="10" fill="url(#cushionGrad)" filter="url(#shadow)" />
        
        {/* Seat Base */}
        <rect x="30" y="105" width="140" height="12" rx="4" fill="url(#woodGrad)" />
        
        {/* Front Legs */}
        <rect x="40" y="115" width="14" height="60" rx="5" fill="url(#legGrad)" filter="url(#shadow)" />
        <rect x="146" y="115" width="14" height="60" rx="5" fill="url(#legGrad)" filter="url(#shadow)" />
        
        {/* Back Legs */}
        <rect x="25" y="140" width="12" height="40" rx="4" fill="url(#legGrad)" opacity="0.7" />
        <rect x="163" y="140" width="12" height="40" rx="4" fill="url(#legGrad)" opacity="0.7" />
        
        {/* Armrests */}
        <rect x="22" y="80" width="25" height="10" rx="4" fill="url(#woodGrad)" filter="url(#shadow)" />
        <rect x="153" y="80" width="25" height="10" rx="4" fill="url(#woodGrad)" filter="url(#shadow)" />
        
        {/* Armrest Supports */}
        <rect x="44" y="88" width="8" height="20" rx="3" fill="url(#woodGrad)" />
        <rect x="148" y="88" width="8" height="20" rx="3" fill="url(#woodGrad)" />
        
        {/* Decorative Carving */}
        <circle cx="100" cy="55" r="12" fill="none" stroke="url(#woodGrad)" strokeWidth="3" opacity="0.5" />
        <circle cx="100" cy="55" r="5" fill="url(#woodGrad)" opacity="0.3" />
        
        {/* Premium Badge */}
        <circle cx="170" cy="30" r="20" fill="#B8860B" filter="url(#shadow)" />
        <text x="170" y="36" textAnchor="middle" fill="white" fontSize="16" fontWeight="bold" fontFamily="serif">P</text>
      </svg>
      
      {showText && (
        <div>
          <h1 className={textSize[size] + ' font-black leading-none tracking-tight ' + (white ? 'text-white' : 'text-gray-900')}>
            Furni<span className="text-amber-500">Shop</span>
          </h1>
          <p className={subSize[size] + ' tracking-[0.2em] uppercase font-bold ' + (white ? 'text-amber-300' : 'text-amber-600')}>
            Premium Furniture
          </p>
        </div>
      )}
    </div>
  );
}
