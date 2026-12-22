import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  BookOpen,
  ClipboardList,
  Users,
  UserCircle,
  LogOut,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Avatar } from '../common/Avatar';
import { Badge } from '../common/Badge';
import { isProfessor, getRoleLabel } from '../../utils/auth';

const STUDENT_NAV = [
  { to: '/student', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/student/assignments', label: 'My Assignments', icon: BookOpen },
  { to: '/student/profile', label: 'Profile', icon: UserCircle },
];

const ADMIN_NAV = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/assignments', label: 'Assignments', icon: ClipboardList },
  { to: '/admin/students', label: 'Students', icon: Users },
  { to: '/admin/profile', label: 'Profile', icon: UserCircle },
];

function BrandMark() {
  return (
    <div className="flex items-center gap-2.5">
      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#3730A3] text-white shadow-xs dark:bg-[#4F46E5]">
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M4 6.5C4 5.67 4.67 5 5.5 5H11C12.1 5 13 5.9 13 7V19C13 18.45 12.55 18 12 18H5.5C4.67 18 4 17.33 4 16.5V6.5Z"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M20 6.5C20 5.67 19.33 5 18.5 5H13C11.9 5 11 5.9 11 7V19C11 18.45 11.45 18 12 18H18.5C19.33 18 20 17.33 20 16.5V6.5Z"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      <div className="leading-tight">
        <span className="block text-sm font-semibold tracking-tight text-[#172033] dark:text-[#F8FAFC]">
          CourseDesk
        </span>
        <span className="block text-[11px] text-[#64748B] dark:text-[#94A3B8]">
          Academic Workspace
        </span>
      </div>
    </div>
  );
}

export function Sidebar({ isOpen, onClose }) {
  const { currentUser, logout } = useApp();
  const navigate = useNavigate();

  if (!currentUser) return null;

  const isProf = isProfessor(currentUser);
  const navItems = isProf ? ADMIN_NAV : STUDENT_NAV;

  const handleLogout = () => {
    logout();
    onClose?.();
    navigate('/login');
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-white dark:bg-[#0F172A]">
      <div className="flex h-14 items-center justify-between border-b border-[#E5E7EB] px-4 dark:border-[#1E293B]">
        <BrandMark />
        <button
          type="button"
          onClick={onClose}
          aria-label="Close navigation menu"
          className="rounded-lg p-1.5 text-[#64748B] hover:bg-[#F1F5F9] lg:hidden dark:text-[#94A3B8] dark:hover:bg-[#1E293B] cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4" aria-label="Primary navigation">
        <p className="mb-2 px-2.5 text-[11px] font-medium uppercase tracking-wider text-[#94A3B8]">
          {currentUser.role === 'admin' ? 'Faculty' : 'Coursework'}
        </p>
        {navItems.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={onClose}
            className={({ isActive }) =>
              `group flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-medium transition-colors ${
                isActive
                  ? 'bg-[#EEF2FF] text-[#3730A3] dark:bg-[#1E1B4B]/70 dark:text-[#A5B4FC]'
                  : 'text-[#475569] hover:bg-[#F8FAFC] hover:text-[#172033] dark:text-[#94A3B8] dark:hover:bg-[#1E293B] dark:hover:text-[#F1F5F9]'
              }`
            }
          >
            <Icon className="h-4 w-4 shrink-0" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-[#E5E7EB] p-3 dark:border-[#1E293B]">
        <div className="mb-2 flex items-center gap-2.5 rounded-lg px-2 py-1.5">
          <Avatar name={currentUser.name} role={currentUser.role} size="sm" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold text-[#172033] dark:text-[#F1F5F9]">
              {currentUser.name}
            </p>
            <p className="truncate text-[11px] text-[#64748B] dark:text-[#94A3B8]">
              {currentUser.email}
            </p>
          </div>
        </div>
        <div className="flex items-center justify-between gap-2 px-2">
          <Badge variant={currentUser.role}>
            {getRoleLabel(currentUser)}
          </Badge>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium text-[#64748B] transition-colors hover:bg-[#FEF2F2] hover:text-[#DC2626] dark:text-[#94A3B8] dark:hover:bg-[#450A0A]/50 dark:hover:text-[#F87171] cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Log out</span>
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop fixed sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-60 lg:border-r lg:border-[#E5E7EB] dark:lg:border-[#1E293B]">
        {sidebarContent}
      </aside>

      {/* Mobile drawer */}
      {isOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-[#0F172A]/45 backdrop-blur-[1px]"
            onClick={onClose}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-64 max-w-[80vw] border-r border-[#E5E7EB] shadow-xl dark:border-[#1E293B]">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
