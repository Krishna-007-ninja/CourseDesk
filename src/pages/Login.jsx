import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, GraduationCap, ShieldCheck, Sun, Moon, AlertCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Avatar } from '../components/common/Avatar';
import { Badge } from '../components/common/Badge';

export function Login() {
  const { admins, students, login, theme, toggleTheme, storageNotice, clearStorageNotice } =
    useApp();
  const navigate = useNavigate();
  const [roleTab, setRoleTab] = useState('admin');
  const [error, setError] = useState(null);

  const visibleAccounts = roleTab === 'admin' ? admins : students;

  const handleSelectAccount = (user) => {
    setError(null);
    const result = login(user.id);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    navigate(user.role === 'admin' ? '/admin' : '/student', { replace: true });
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#172033] dark:bg-[#0B1120] dark:text-[#F1F5F9]">
      <div className="mx-auto flex min-h-screen max-w-5xl flex-col px-4 py-6 sm:px-6">
        {/* Top bar */}
        <header className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#3730A3] text-white shadow-xs dark:bg-[#4F46E5]">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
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
            <span className="text-sm font-semibold tracking-tight">CourseDesk</span>
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5E7EB] bg-white text-[#475569] transition-colors hover:bg-[#F8FAFC] dark:border-[#334155] dark:bg-[#0F172A] dark:text-[#CBD5E1] cursor-pointer"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </header>

        {/* Main centered panel */}
        <main className="flex flex-1 flex-col items-center justify-center py-10">
          <div className="w-full max-w-lg">
            <div className="mb-6 text-center">
              <h1 className="text-2xl font-semibold tracking-tight text-[#172033] sm:text-[28px] dark:text-[#F8FAFC]">
                Sign in to CourseDesk
              </h1>
              <p className="mt-2 text-sm text-[#64748B] dark:text-[#94A3B8]">
                Select a demo account below to enter the assignment dashboard. No password required.
              </p>
            </div>

            {storageNotice && (
              <div
                role="alert"
                className="mb-4 flex items-start gap-2 rounded-lg border border-[#FDE68A] bg-[#FFFBEB] px-3 py-2 text-xs text-[#92400E] dark:border-[#92400E] dark:bg-[#451A03]/50 dark:text-[#FCD34D]"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span className="flex-1">{storageNotice}</span>
                <button
                  type="button"
                  onClick={clearStorageNotice}
                  className="underline cursor-pointer"
                >
                  Dismiss
                </button>
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="mb-4 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-xs text-[#B91C1C]"
              >
                {error}
              </div>
            )}

            <div className="overflow-hidden rounded-xl border border-[#E5E7EB] bg-white shadow-xs dark:border-[#1E293B] dark:bg-[#0F172A]">
              {/* Role selector tabs */}
              <div
                role="tablist"
                aria-label="Account role"
                className="grid grid-cols-2 border-b border-[#E5E7EB] bg-[#F8FAFC] p-1 dark:border-[#1E293B] dark:bg-[#0B1120]"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={roleTab === 'admin'}
                  onClick={() => setRoleTab('admin')}
                  className={`flex items-center justify-center gap-2 rounded-lg py-2 text-xs font-medium transition-colors cursor-pointer ${
                    roleTab === 'admin'
                      ? 'bg-white text-[#172033] shadow-xs dark:bg-[#1E293B] dark:text-[#F8FAFC]'
                      : 'text-[#64748B] hover:text-[#172033] dark:text-[#94A3B8] dark:hover:text-[#F1F5F9]'
                  }`}
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  <span>Administrators ({admins.length})</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={roleTab === 'student'}
                  onClick={() => setRoleTab('student')}
                  className={`flex items-center justify-center gap-2 rounded-lg py-2 text-xs font-medium transition-colors cursor-pointer ${
                    roleTab === 'student'
                      ? 'bg-white text-[#172033] shadow-xs dark:bg-[#1E293B] dark:text-[#F8FAFC]'
                      : 'text-[#64748B] hover:text-[#172033] dark:text-[#94A3B8] dark:hover:text-[#F1F5F9]'
                  }`}
                >
                  <GraduationCap className="h-3.5 w-3.5" />
                  <span>Students ({students.length})</span>
                </button>
              </div>

              {/* Account list */}
              <div className="divide-y divide-[#E5E7EB] dark:divide-[#1E293B]">
                {visibleAccounts.map((user) => (
                  <button
                    key={user.id}
                    type="button"
                    onClick={() => handleSelectAccount(user)}
                    className="group flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left transition-colors hover:bg-[#F8FAFC] dark:hover:bg-[#1E293B]/60 cursor-pointer"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <Avatar name={user.name} role={user.role} size="md" />
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="truncate text-sm font-medium text-[#172033] dark:text-[#F1F5F9]">
                            {user.name}
                          </span>
                          <Badge variant={user.role}>
                            {user.role === 'admin' ? 'Admin' : 'Student'}
                          </Badge>
                        </div>
                        <p className="truncate text-xs text-[#64748B] dark:text-[#94A3B8]">
                          {user.email}
                        </p>
                      </div>
                    </div>
                    <ArrowRight className="h-4 w-4 shrink-0 text-[#94A3B8] transition-transform group-hover:translate-x-0.5 group-hover:text-[#3730A3] dark:group-hover:text-[#A5B4FC]" />
                  </button>
                ))}
              </div>
            </div>

            <p className="mt-4 text-center text-xs text-[#64748B] dark:text-[#94A3B8]">
              Changes persist in your browser&apos;s localStorage. Switch accounts anytime to see real-time updates between professor and student views.
            </p>
          </div>
        </main>

        <footer className="text-center text-xs text-[#94A3B8]">
          CourseDesk &middot; Assignment &amp; Review Dashboard
        </footer>
      </div>
    </div>
  );
}
