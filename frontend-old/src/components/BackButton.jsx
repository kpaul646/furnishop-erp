import { useNavigate } from 'react-router-dom';

export default function BackButton({ className = '' }) {
  const navigate = useNavigate();

  return (
    <button
      onClick={() => navigate(-1)}
      className={'group flex items-center gap-2 px-4 py-2.5 bg-white/90 backdrop-blur-sm border border-gray-200 rounded-2xl text-gray-700 hover:text-amber-700 hover:border-amber-300 hover:shadow-lg transition-all duration-300 transform hover:-translate-x-1 ' + className}>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="group-hover:-translate-x-1 transition-transform">
        <path d="M19 12H5M12 19l-7-7 7-7"/>
      </svg>
      <span className="font-medium text-sm">Back</span>
    </button>
  );
}
