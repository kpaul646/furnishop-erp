import { create } from 'zustand';

interface DarkModeState {
  isDark: boolean;
  toggleDark: () => void;
}

export const useDarkMode = create<DarkModeState>((set) => ({
  isDark: localStorage.getItem('darkMode') === 'true',
  toggleDark: () => set((state) => {
    const newValue = !state.isDark;
    localStorage.setItem('darkMode', String(newValue));
    return { isDark: newValue };
  }),
}));
