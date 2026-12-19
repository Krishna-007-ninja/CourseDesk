const VARIANTS = {
  primary:
    'bg-[#3730A3] text-white hover:bg-[#312E81] border border-transparent shadow-xs dark:bg-[#4F46E5] dark:hover:bg-[#4338CA]',
  secondary:
    'bg-white text-[#172033] border border-[#E5E7EB] hover:bg-[#F8FAFC] dark:bg-[#1E293B] dark:text-[#F1F5F9] dark:border-[#334155] dark:hover:bg-[#273549]',
  danger:
    'bg-[#DC2626] text-white hover:bg-[#B91C1C] border border-transparent shadow-xs',
  dangerOutline:
    'bg-white text-[#DC2626] border border-[#FECACA] hover:bg-[#FEF2F2] dark:bg-transparent dark:border-[#7F1D1D] dark:text-[#F87171] dark:hover:bg-[#450A0A]/40',
  success:
    'bg-[#16A34A] text-white hover:bg-[#15803D] border border-transparent shadow-xs',
  ghost:
    'bg-transparent text-[#64748B] hover:text-[#172033] hover:bg-[#F1F5F9] border border-transparent dark:text-[#94A3B8] dark:hover:text-[#F1F5F9] dark:hover:bg-[#1E293B]',
};

const SIZES = {
  sm: 'h-8 px-3 text-xs gap-1.5',
  md: 'h-9 px-3.5 text-sm gap-2',
  lg: 'h-10 px-4 text-sm gap-2',
  icon: 'h-8 w-8 p-0',
};

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  type = 'button',
  className = '',
  disabled = false,
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled}
      className={`inline-flex items-center justify-center rounded-lg font-medium whitespace-nowrap transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4F46E5] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer ${VARIANTS[variant] || VARIANTS.primary} ${SIZES[size] || SIZES.md} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
