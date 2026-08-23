export default function ModulePlaceholder({ title, description }: { title: string; description: string }) {
  return (
    <div className="min-h-[400px] flex items-center justify-center">
      <div className="text-center">
        <div className="w-20 h-20 rounded-full bg-[#EFF6FC] flex items-center justify-center mx-auto mb-4">
          <span className="text-4xl">🏗️</span>
        </div>
        <h1 className="text-2xl font-bold text-[#323130]">{title}</h1>
        <p className="text-[#605E5C] mt-2 max-w-md">{description}</p>
        <span className="inline-block mt-4 px-4 py-2 bg-[#FFF4CE] text-[#8A6D00] rounded text-sm font-semibold">
          Module Under Construction
        </span>
      </div>
    </div>
  );
}
