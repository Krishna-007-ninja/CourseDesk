import { useState } from 'react';
import { AlertCircle, X } from 'lucide-react';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { useApp } from '../../context/AppContext';

export function DashboardLayout({ title, children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { storageNotice, clearStorageNotice } = useApp();

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#172033] dark:bg-[#0B1120] dark:text-[#F1F5F9]">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex min-h-screen flex-col lg:pl-60">
        <Header title={title} onOpenMenu={() => setSidebarOpen(true)} />

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:py-8">
          {storageNotice && (
            <div
              role="alert"
              className="mb-5 flex items-start gap-2.5 rounded-lg border border-[#FDE68A] bg-[#FFFBEB] px-3.5 py-2.5 text-xs text-[#92400E] dark:border-[#92400E] dark:bg-[#451A03]/50 dark:text-[#FCD34D]"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <p className="flex-1 leading-relaxed">{storageNotice}</p>
              <button
                type="button"
                onClick={clearStorageNotice}
                aria-label="Dismiss storage notice"
                className="rounded p-0.5 hover:bg-[#FEF3C7] dark:hover:bg-[#78350F]/50 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
          {children}
        </main>
      </div>
    </div>
  );
}
