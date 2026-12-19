import { isPastDate } from './dateUtils';

/**
 * Effective status for a single student on a given assignment.
 * A submitted assignment stays "Submitted" even after its due date.
 */
export function getStudentAssignmentStatus(assignment, studentId) {
  const record = assignment?.submissions?.[studentId];
  if (record?.status === 'Submitted') {
    return 'Submitted';
  }
  if (isPastDate(assignment?.dueDate)) {
    return 'Overdue';
  }
  return 'Pending';
}

/**
 * Calculate percentage safely, returning 0 when denominator is 0.
 */
export function calculatePercentage(completed, total) {
  if (!total || total <= 0) return 0;
  return Math.round((completed / total) * 100);
}

/**
 * Student-specific summary metrics.
 */
export function getStudentStats(assignments, studentId) {
  const assigned = assignments.filter((a) =>
    a.assignedStudentIds.includes(studentId)
  );

  let submitted = 0;
  let pending = 0;
  let overdue = 0;

  for (const assignment of assigned) {
    const status = getStudentAssignmentStatus(assignment, studentId);
    if (status === 'Submitted') submitted += 1;
    else if (status === 'Overdue') overdue += 1;
    else pending += 1;
  }

  const total = assigned.length;
  const completionRate = calculatePercentage(submitted, total);

  return {
    total,
    submitted,
    pending,
    overdue,
    completionRate,
    assignments: assigned,
  };
}

/**
 * Submission summary for a single assignment across its assigned students.
 */
export function getAssignmentSubmissionStats(assignment) {
  const assignedIds = assignment?.assignedStudentIds || [];
  const totalAssigned = assignedIds.length;
  let submitted = 0;
  let overdue = 0;
  let pending = 0;

  for (const studentId of assignedIds) {
    const status = getStudentAssignmentStatus(assignment, studentId);
    if (status === 'Submitted') submitted += 1;
    else if (status === 'Overdue') overdue += 1;
    else pending += 1;
  }

  return {
    totalAssigned,
    submitted,
    pending,
    overdue,
    notSubmitted: totalAssigned - submitted,
    completionRate: calculatePercentage(submitted, totalAssigned),
  };
}

/**
 * Admin-scoped dashboard metrics (only counts assignments created by adminId).
 */
export function getAdminStats(assignments, students, adminId) {
  const ownAssignments = assignments.filter((a) => a.createdBy === adminId);
  let totalSubmissions = 0;
  let totalExpectedSubmissions = 0;

  for (const assignment of ownAssignments) {
    const stats = getAssignmentSubmissionStats(assignment);
    totalSubmissions += stats.submitted;
    totalExpectedSubmissions += stats.totalAssigned;
  }

  const pendingSubmissions = totalExpectedSubmissions - totalSubmissions;
  const completionRate = calculatePercentage(
    totalSubmissions,
    totalExpectedSubmissions
  );

  return {
    totalAssignments: ownAssignments.length,
    totalStudents: students.length,
    totalSubmissions,
    pendingSubmissions,
    totalExpectedSubmissions,
    completionRate,
    assignments: ownAssignments,
  };
}

/**
 * Generate clean uppercase initials from a full name (skipping honorifics like Dr./Prof.).
 */
export function getInitials(name = '') {
  const cleaned = name
    .replace(/^(Dr\.|Prof\.|Mr\.|Ms\.|Mrs\.)\s+/i, '')
    .trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}
