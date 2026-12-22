import { Menu, Sun, Moon } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Badge } from '../common/Badge';
import { getRoleLabel } from '../../utils/auth';

export function Header({ title, onOpenMenu }) {
  const { currentUser, theme, toggleTheme } = useApp();

  return (
    <header className="sticky top-0 z-20 flex h-14 items-center justify-between gap-4 border-b border-[#E5E7EB] bg-white/90 px-4 backdrop-blur-sm sm:px-6 dark:border-[#1E293B] dark:bg-[#0F172A]/90">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMenu}
          aria-label="Open navigation menu"
          className="rounded-lg p-1.5 text-[#475569] hover:bg-[#F1F5F9] lg:hidden dark:text-[#94A3B8] dark:hover:bg-[#1E293B] cursor-pointer"
        >
          <Menu className="h-5 w-5" />
        </button>
        <h1 className="truncate text-sm font-semibold text-[#172033] sm:text-base dark:text-[#F8FAFC]">
          {title}
        </h1>
      </div>

      <div className="flex items-center gap-2.5">
        {currentUser && (
          <div className="hidden items-center gap-2 sm:flex">
            <span className="text-xs text-[#64748B] dark:text-[#94A3B8]">
              {currentUser.name}
            </span>
            <Badge variant={currentUser.role}>
              {getRoleLabel(currentUser)}
            </Badge>
          </div>
        )}
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5E7EB] bg-white text-[#475569] transition-colors hover:bg-[#F8FAFC] hover:text-[#172033] dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#CBD5E1] dark:hover:bg-[#273549] cursor-pointer"
        >
          {theme === 'dark' ? (
            <Sun className="h-4 w-4" />
          ) : (
            <Moon className="h-4 w-4" />
          )}
        </button>
      </div>
    </header>
  );
}
