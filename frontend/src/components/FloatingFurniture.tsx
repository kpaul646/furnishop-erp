export default function FloatingFurniture() {
  const items = [
    { emoji: 'S', size: 'text-4xl md:text-6xl', pos: 'top-[15%] left-[5%]', delay: '0s', duration: '4s' },
    { emoji: 'S', size: 'text-3xl md:text-5xl', pos: 'top-[25%] right-[8%]', delay: '1s', duration: '5s' },
    { emoji: 'S', size: 'text-2xl md:text-4xl', pos: 'bottom-[20%] left-[10%]', delay: '2s', duration: '3.5s' },
    { emoji: 'S', size: 'text-5xl md:text-7xl', pos: 'bottom-[15%] right-[5%]', delay: '0.5s', duration: '6s' },
    { emoji: 'S', size: 'text-3xl md:text-5xl', pos: 'top-[50%] right-[15%]', delay: '1.5s', duration: '4.5s' },
    { emoji: 'S', size: 'text-2xl md:text-3xl', pos: 'top-[40%] left-[60%]', delay: '3s', duration: '5.5s' },
    { emoji: 'S', size: 'text-4xl md:text-6xl', pos: 'bottom-[30%] left-[40%]', delay: '0.8s', duration: '4.8s' },
    { emoji: 'S', size: 'text-xl md:text-3xl', pos: 'top-[10%] left-[50%]', delay: '2.5s', duration: '3.8s' },
  ];

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
      {items.map((item, i) => (
        <div
          key={i}
          className={'absolute ' + item.pos + ' ' + item.size + ' font-black text-white/10 animate-float'}
          style={{
            animationDelay: item.delay,
            animationDuration: item.duration,
          }}
        >
          {item.emoji}
        </div>
      ))}
    </div>
  );
}
