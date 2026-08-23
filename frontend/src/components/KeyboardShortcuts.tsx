import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export default function KeyboardShortcuts() {
  const navigate = useNavigate();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger when typing in inputs
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.ctrlKey || e.metaKey) return; // Let Ctrl+K etc work

      switch (e.key.toLowerCase()) {
        case 'd': navigate('/admin'); break;
        case 'p': navigate('/admin/products'); break;
        case 'o': navigate('/admin/orders'); break;
        case 's': navigate('/admin/pos'); break;
        case 't': navigate('/admin/transfers'); break;
        case 'a': navigate('/admin/adverts'); break;
        case 'r': navigate('/admin/analytics'); break;
        case 'u': navigate('/admin/users'); break;
        case 'v': navigate('/admin/stores'); break;
        case 'e': navigate('/admin/settings'); break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [navigate]);

  return null; // Invisible component
}
