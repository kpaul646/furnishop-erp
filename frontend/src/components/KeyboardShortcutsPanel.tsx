import { useState, useEffect } from 'react';
import { Keyboard, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function KeyboardShortcutsPanel() {
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ctrl/Cmd + K to open shortcuts
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        setIsOpen(!isOpen);
      }
      
      // Escape to close
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
      
      // Quick navigation
      if (e.ctrlKey || e.metaKey) {
        switch(e.key) {
          case '1': e.preventDefault(); navigate('/admin'); break;
          case '2': e.preventDefault(); navigate('/admin/products'); break;
          case '3': e.preventDefault(); navigate('/admin/orders'); break;
          case '4': e.preventDefault(); navigate('/admin/pos'); break;
          case '5': e.preventDefault(); navigate('/admin/analytics'); break;
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, navigate]);

  const shortcuts = [
    { keys: 'Ctrl + K', description: 'Open shortcuts panel' },
    { keys: 'Ctrl + 1', description: 'Go to Dashboard' },
    { keys: 'Ctrl + 2', description: 'Go to Products' },
    { keys: 'Ctrl + 3', description: 'Go to Orders' },
    { keys: 'Ctrl + 4', description: 'Go to POS' },
    { keys: 'Ctrl + 5', description: 'Go to Analytics' },
    { keys: 'Esc', description: 'Close panel' },
  ];

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl w-[500px] p-6 modal-animation shadow-2xl">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <Keyboard size={20} className="text-blue-600" />
            Keyboard Shortcuts
          </h2>
          <button onClick={() => setIsOpen(false)} className="p-2 hover:bg-slate-100 rounded-lg">
            <X size={20} className="text-slate-500" />
          </button>
        </div>

        <div className="space-y-3">
          {shortcuts.map((shortcut, index) => (
            <div key={index} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
              <span className="text-sm text-slate-600">{shortcut.description}</span>
              <kbd className="px-3 py-1 bg-white border border-slate-300 rounded-lg text-xs font-semibold text-slate-700 shadow-sm">
                {shortcut.keys}
              </kbd>
            </div>
          ))}
        </div>

        <p className="text-xs text-slate-400 mt-4 text-center">
          Press Ctrl + K to toggle this panel
        </p>
      </div>
    </div>
  );
}
