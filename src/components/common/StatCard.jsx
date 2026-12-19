export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = 'neutral',
}) {
  const iconTone = {
    neutral:
      'text-[#64748B] bg-[#F8FAFC] border-[#E5E7EB] dark:text-[#94A3B8] dark:bg-[#1E293B] dark:border-[#334155]',
    primary:
      'text-[#3730A3] bg-[#EEF2FF] border-[#C7D2FE] dark:text-[#A5B4FC] dark:bg-[#1E1B4B]/60 dark:border-[#3730A3]',
    success:
      'text-[#15803D] bg-[#F0FDF4] border-[#BBF7D0] dark:text-[#4ADE80] dark:bg-[#052E16]/50 dark:border-[#166534]',
    warning:
      'text-[#B45309] bg-[#FFFBEB] border-[#FDE68A] dark:text-[#FBBF24] dark:bg-[#451A03]/50 dark:border-[#92400E]',
    danger:
      'text-[#B91C1C] bg-[#FEF2F2] border-[#FECACA] dark:text-[#F87171] dark:bg-[#450A0A]/50 dark:border-[#991B1B]',
  }[tone];

  return (
    <div className="rounded-xl border border-[#E5E7EB] bg-white p-4 dark:border-[#1E293B] dark:bg-[#0F172A]">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-[#64748B] dark:text-[#94A3B8]">
            {label}
          </p>
          <p className="mt-1.5 text-2xl font-semibold tracking-tight tabular-nums text-[#172033] dark:text-[#F8FAFC]">
            {value}
          </p>
        </div>
        {Icon && (
          <div
            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${iconTone}`}
          >
            <Icon className="h-4 w-4" />
          </div>
        )}
      </div>
      {hint && (
        <p className="mt-2 text-xs text-[#64748B] dark:text-[#94A3B8]">{hint}</p>
      )}
    </div>
  );
}
