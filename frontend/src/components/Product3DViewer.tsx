import { useState } from 'react';
import { RotateCcw, Maximize2 } from 'lucide-react';

export default function Product3DViewer({ images }: { images: string[] }) {
  const [current, setCurrent] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);

  if (!images?.length) return null;

  const rotate = (direction: number) => {
    setCurrent(prev => (prev + direction + images.length) % images.length);
  };

  return (
    <div className={'relative group ' + (isFullscreen ? 'fixed inset-0 z-[100] bg-black' : '')}>
      <div className="relative overflow-hidden rounded-2xl" 
        onMouseMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const x = e.clientX - rect.left;
          const pct = x / rect.width;
          setCurrent(Math.floor(pct * images.length) % images.length);
        }}>
        <img src={images[current]} alt="Product" className="w-full h-full object-cover transition-transform duration-75" />
      </div>
      
      <div className="absolute bottom-4 left-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
        <button onClick={() => rotate(-1)} className="w-10 h-10 rounded-full bg-white/80 flex items-center justify-center shadow-lg"><RotateCcw size={16} /></button>
        <button onClick={() => setIsFullscreen(!isFullscreen)} className="w-10 h-10 rounded-full bg-white/80 flex items-center justify-center shadow-lg"><Maximize2 size={16} /></button>
      </div>
      
      <div className="absolute bottom-4 right-4 bg-black/60 text-white text-xs px-3 py-1.5 rounded-full">
        {current + 1} / {images.length}
      </div>
    </div>
  );
}
