import { getInitials } from '../../utils/calculations';

const SIZES = {
  sm: 'h-7 w-7 text-[11px]',
  md: 'h-8 w-8 text-xs',
  lg: 'h-11 w-11 text-sm',
  xl: 'h-14 w-14 text-base',
};

export function Avatar({ name, role = 'student', size = 'md', className = '' }) {
  const palette =
    role === 'admin'
      ? 'bg-[#EEF2FF] text-[#3730A3] border-[#C7D2FE] dark:bg-[#1E1B4B] dark:text-[#A5B4FC] dark:border-[#3730A3]'
      : 'bg-[#F1F5F9] text-[#334155] border-[#CBD5E1] dark:bg-[#1E293B] dark:text-[#E2E8F0] dark:border-[#334155]';

  return (
    <div
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center rounded-lg border font-semibold ${palette} ${SIZES[size] || SIZES.md} ${className}`}
    >
      {getInitials(name)}
    </div>
  );
}
