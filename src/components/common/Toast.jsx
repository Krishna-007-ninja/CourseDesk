import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

const STYLES = {
  success:
    'border-[#BBF7D0] bg-white text-[#172033] dark:border-[#166534] dark:bg-[#0F172A] dark:text-[#F1F5F9]',
  error:
    'border-[#FECACA] bg-white text-[#172033] dark:border-[#991B1B] dark:bg-[#0F172A] dark:text-[#F1F5F9]',
  info:
    'border-[#CBD5E1] bg-white text-[#172033] dark:border-[#334155] dark:bg-[#0F172A] dark:text-[#F1F5F9]',
};

const ICONS = {
  success: <CheckCircle2 className="h-4 w-4 text-[#16A34A]" />,
  error: <AlertCircle className="h-4 w-4 text-[#DC2626]" />,
  info: <Info className="h-4 w-4 text-[#3730A3] dark:text-[#818CF8]" />,
};

export function Toast({ toast, onDismiss }) {
  if (!toast) return null;

  return (
    <div
      className="fixed bottom-4 right-4 z-50 max-w-sm"
      role="status"
      aria-live="polite"
    >
      <div
        className={`flex items-center gap-2.5 rounded-lg border px-3.5 py-2.5 shadow-lg ${STYLES[toast.type] || STYLES.info}`}
      >
        <span className="shrink-0">{ICONS[toast.type] || ICONS.info}</span>
        <span className="text-xs font-medium">{toast.message}</span>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notification"
          className="ml-1 rounded p-0.5 text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#172033] dark:hover:bg-[#1E293B] dark:hover:text-[#F1F5F9] cursor-pointer"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
