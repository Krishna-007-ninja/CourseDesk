export function ProgressBar({
  value = 0,
  max = 100,
  label,
  sublabel,
  size = 'md',
  tone = 'primary',
  className = '',
}) {
  const percentage = max > 0 ? Math.min(100, Math.max(0, Math.round((value / max) * 100))) : 0;

  const trackHeight = size === 'sm' ? 'h-1.5' : size === 'lg' ? 'h-2.5' : 'h-2';

  const fillColor =
    tone === 'success' || percentage === 100
      ? 'bg-[#16A34A]'
      : tone === 'danger'
        ? 'bg-[#DC2626]'
        : tone === 'warning'
          ? 'bg-[#D97706]'
          : 'bg-[#3730A3] dark:bg-[#6366F1]';

  return (
    <div className={`w-full ${className}`}>
      {(label || sublabel) && (
        <div className="mb-1.5 flex items-baseline justify-between gap-2 text-xs">
          {label && (
            <span className="font-medium text-[#172033] dark:text-[#F1F5F9]">
              {label}
            </span>
          )}
          {sublabel && (
            <span className="tabular-nums text-[#64748B] dark:text-[#94A3B8]">
              {sublabel}
            </span>
          )}
        </div>
      )}
      <div
        role="progressbar"
        aria-valuenow={percentage}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label || 'Completion progress'}
        className={`w-full overflow-hidden rounded-full bg-[#E5E7EB] dark:bg-[#1E293B] ${trackHeight}`}
      >
        <div
          className={`${trackHeight} rounded-full transition-all duration-300 ease-out ${fillColor}`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}
