const BADGE_STYLES = {
  Submitted:
    'bg-[#F0FDF4] text-[#15803D] border-[#BBF7D0] dark:bg-[#052E16]/60 dark:text-[#4ADE80] dark:border-[#166534]',
  Pending:
    'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A] dark:bg-[#451A03]/60 dark:text-[#FBBF24] dark:border-[#92400E]',
  Overdue:
    'bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA] dark:bg-[#450A0A]/60 dark:text-[#F87171] dark:border-[#991B1B]',
  admin:
    'bg-[#EEF2FF] text-[#3730A3] border-[#C7D2FE] dark:bg-[#1E1B4B]/70 dark:text-[#A5B4FC] dark:border-[#3730A3]',
  professor:
    'bg-[#EEF2FF] text-[#3730A3] border-[#C7D2FE] dark:bg-[#1E1B4B]/70 dark:text-[#A5B4FC] dark:border-[#3730A3]',
  student:
    'bg-[#F1F5F9] text-[#475569] border-[#E2E8F0] dark:bg-[#1E293B] dark:text-[#CBD5E1] dark:border-[#334155]',
  group:
    'bg-[#F5F3FF] text-[#6D28D9] border-[#DDD6FE] dark:bg-[#2E1065]/60 dark:text-[#C4B5FD] dark:border-[#5B21B6]',
  individual:
    'bg-[#F0F9FF] text-[#0369A1] border-[#BAE6FD] dark:bg-[#082F49]/60 dark:text-[#7DD3FC] dark:border-[#075985]',
  leader:
    'bg-[#FEF3C7] text-[#92400E] border-[#FDE68A] dark:bg-[#451A03]/70 dark:text-[#FCD34D] dark:border-[#92400E]',
  neutral:
    'bg-[#F8FAFC] text-[#475569] border-[#E5E7EB] dark:bg-[#1E293B] dark:text-[#CBD5E1] dark:border-[#334155]',
};

const DOT_COLORS = {
  Submitted: 'bg-[#16A34A]',
  Pending: 'bg-[#D97706]',
  Overdue: 'bg-[#DC2626]',
};

export function Badge({
  children,
  variant = 'neutral',
  showDot = false,
  className = '',
}) {
  const style = BADGE_STYLES[variant] || BADGE_STYLES.neutral;
  const dotColor = DOT_COLORS[variant];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-xs font-medium whitespace-nowrap ${style} ${className}`}
    >
      {showDot && dotColor && (
        <span className={`h-1.5 w-1.5 rounded-full ${dotColor}`} aria-hidden="true" />
      )}
      {children}
    </span>
  );
}
