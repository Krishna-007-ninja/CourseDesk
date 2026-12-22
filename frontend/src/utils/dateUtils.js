/**
 * Parse a YYYY-MM-DD or YYYY-MM-DDTHH:mm string as local time to avoid timezone drift.
 * Date-only strings are treated as end-of-day (23:59:59) for deadline checks when requested,
 * or local midnight for display/calendar comparisons.
 */
export function hasTimeComponent(dateString) {
  return typeof dateString === 'string' && dateString.includes('T');
}

export function parseLocalDate(dateString, { endOfDayIfDateOnly = false } = {}) {
  if (!dateString || typeof dateString !== 'string') return null;

  // Handle datetime-local format: YYYY-MM-DDTHH:mm (or with seconds)
  const localDateTimeMatch = dateString.match(
    /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/
  );
  if (localDateTimeMatch && !dateString.endsWith('Z')) {
    const [, y, m, d, hh, mm] = localDateTimeMatch;
    return new Date(Number(y), Number(m) - 1, Number(d), Number(hh), Number(mm), 0, 0);
  }

  // Handle date-only format: YYYY-MM-DD
  const dateOnlyMatch = dateString.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (dateOnlyMatch) {
    const [, y, m, d] = dateOnlyMatch;
    if (endOfDayIfDateOnly) {
      return new Date(Number(y), Number(m) - 1, Number(d), 23, 59, 59, 999);
    }
    return new Date(Number(y), Number(m) - 1, Number(d), 0, 0, 0, 0);
  }

  const parsed = new Date(dateString);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

/**
 * Return today's date string in local YYYY-MM-DD format.
 */
export function getTodayDateString() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Return current local datetime string suitable for datetime-local input min attribute.
 */
export function getNowDateTimeLocalString() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  return `${year}-${month}-${day}T${hours}:${minutes}`;
}

/**
 * Convert a stored date or datetime string to a datetime-local input value.
 */
export function toDateTimeLocalValue(dateString) {
  if (!dateString) return '';
  if (hasTimeComponent(dateString)) {
    return dateString.slice(0, 16);
  }
  return `${dateString}T23:59`;
}

/**
 * Returns true if the deadline (date or datetime) is in the past.
 */
export function isPastDate(dateString) {
  if (!dateString) return false;
  const now = new Date();

  if (hasTimeComponent(dateString)) {
    const due = parseLocalDate(dateString);
    if (!due) return false;
    return due.getTime() < now.getTime();
  }

  // Date-only (Round 1 compatibility): overdue once strictly before today
  const due = parseLocalDate(dateString);
  if (!due) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return due.getTime() < today.getTime();
}

/**
 * Human-readable relative due label (e.g., "Due in 5 days", "Due in 3h", "2 days overdue").
 */
export function getDueRelativeLabel(dateString) {
  if (!dateString) return '';
  const now = new Date();

  if (hasTimeComponent(dateString)) {
    const due = parseLocalDate(dateString);
    if (!due) return '';
    const diffMs = due.getTime() - now.getTime();
    const absMs = Math.abs(diffMs);
    const diffMins = Math.round(absMs / (1000 * 60));
    const diffHours = Math.round(absMs / (1000 * 60 * 60));
    const diffDays = Math.round(absMs / (1000 * 60 * 60 * 24));

    if (diffMs < 0) {
      if (diffMins < 60) return `${Math.max(1, diffMins)}m overdue`;
      if (diffHours < 24) return `${diffHours}h overdue`;
      return diffDays === 1 ? '1 day overdue' : `${diffDays} days overdue`;
    }

    if (diffMins < 60) return `Due in ${Math.max(1, diffMins)}m`;
    if (diffHours < 24) return `Due in ${diffHours}h`;
    if (diffDays === 1) return 'Due tomorrow';
    return `Due in ${diffDays} days`;
  }

  const due = parseLocalDate(dateString);
  if (!due) return '';
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const diffDays = Math.round((due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return 'Due today';
  if (diffDays === 1) return 'Due tomorrow';
  if (diffDays > 1) return `Due in ${diffDays} days`;
  if (diffDays === -1) return '1 day overdue';
  return `${Math.abs(diffDays)} days overdue`;
}

/**
 * Format a YYYY-MM-DD or YYYY-MM-DDTHH:mm string cleanly.
 */
export function formatDate(dateString) {
  const date = parseLocalDate(dateString);
  if (!date) return '—';
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

/**
 * Format deadline with time when a time component is present.
 */
export function formatDeadline(dateString) {
  const date = parseLocalDate(dateString);
  if (!date) return '—';
  if (hasTimeComponent(dateString)) {
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
  }
  return formatDate(dateString);
}

/**
 * Format an ISO timestamp string for display (e.g., "Dec 18, 2026, 4:40 PM").
 */
export function formatDateTime(isoString) {
  if (!isoString) return '—';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}
