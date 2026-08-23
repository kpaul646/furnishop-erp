import { useEffect } from 'react';
import { Moon, Sun } from 'lucide-react';
import { useDarkMode } from '../stores/darkMode.store';

export default function DarkModeToggle() {
  const { isDark, toggleDark } = useDarkMode();

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDark]);

  return (
    <button
      onClick={toggleDark}
      className="p-2 rounded-lg hover:bg-slate-100 transition"
    >
      {isDark ? (
        <Sun size={20} className="text-yellow-500" />
      ) : (
        <Moon size={20} className="text-slate-600" />
      )}
    </button>
  );
}
