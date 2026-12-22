import { isPastDate } from './dateUtils';

/**
 * Helper to return the best available submission folder URL (OneDrive first, fallback Drive).
 */
export function getSubmissionLink(assignment) {
  return assignment?.oneDriveLink || assignment?.driveLink || '';
}

/**
 * Helper to determine assignment submission type (defaults to "individual" for Round 1 records).
 */
export function getSubmissionType(assignment) {
  return assignment?.submissionType === 'group' ? 'group' : 'individual';
}

/**
 * Find the group a student belongs to within a specific course.
 */
export function getStudentGroupInCourse(groups = [], courseId, studentId) {
  if (!courseId || !studentId) return null;
  return (
    groups.find(
      (g) => g.courseId === courseId && g.memberIds.includes(studentId)
    ) || null
  );
}

/**
 * Get all groups belonging to a specific course.
 */
export function getGroupsForCourse(groups = [], courseId) {
  if (!courseId) return [];
  return groups.filter((g) => g.courseId === courseId);
}

/**
 * Return the submission record for a student on an assignment (individual or group-aware).
 */
export function getStudentSubmissionRecord(assignment, studentId, groups = []) {
  const type = getSubmissionType(assignment);
  if (type === 'group') {
    const group = getStudentGroupInCourse(groups, assignment?.courseId, studentId);
    if (!group) {
      return { status: 'Pending', submittedAt: null, group: null };
    }
    const record = assignment?.groupSubmissions?.[group.id];
    if (record?.status === 'Submitted') {
      return { ...record, group };
    }
    return { status: 'Pending', submittedAt: null, group };
  }

  return (
    assignment?.submissions?.[studentId] || {
      status: 'Pending',
      submittedAt: null,
    }
  );
}

/**
 * Effective status for a single student on a given assignment.
 * Works seamlessly for both Round 1 individual calls (2 args) and Round 2 group calls (3 args).
 * A submitted assignment stays "Submitted" even after its deadline.
 */
export function getStudentAssignmentStatus(assignment, studentId, groups = []) {
  const record = getStudentSubmissionRecord(assignment, studentId, groups);
  if (record?.status === 'Submitted') {
    return 'Submitted';
  }
  if (isPastDate(assignment?.dueDate)) {
    return 'Overdue';
  }
  return 'Pending';
}

/**
 * Effective status for a specific group on a group assignment.
 */
export function getGroupAssignmentStatus(assignment, groupId) {
  const record = assignment?.groupSubmissions?.[groupId];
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
 * Filter assignments visible to a student (assigned directly or via course enrollment for group tasks).
 */
export function getAssignmentsForStudent(assignments, studentId, courses = []) {
  const enrolledCourseIds = new Set(
    courses
      .filter((c) => c.enrolledStudentIds.includes(studentId))
      .map((c) => c.id)
  );

  return assignments.filter((a) => {
    if (a.assignedStudentIds?.includes(studentId)) return true;
    if (
      getSubmissionType(a) === 'group' &&
      a.courseId &&
      enrolledCourseIds.has(a.courseId)
    ) {
      return true;
    }
    return false;
  });
}

/**
 * Student-specific summary metrics across given assignments.
 */
export function getStudentStats(assignments, studentId, groups = [], courses = []) {
  const assigned =
    courses.length > 0
      ? getAssignmentsForStudent(assignments, studentId, courses)
      : assignments.filter((a) => a.assignedStudentIds.includes(studentId));

  let submitted = 0;
  let pending = 0;
  let overdue = 0;

  for (const assignment of assigned) {
    const status = getStudentAssignmentStatus(assignment, studentId, groups);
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
 * Submission summary for a single assignment across its assigned students OR course groups.
 */
export function getAssignmentSubmissionStats(assignment, groups = []) {
  const type = getSubmissionType(assignment);

  if (type === 'group') {
    const courseGroups = getGroupsForCourse(groups, assignment?.courseId);
    const totalAssigned = courseGroups.length;
    let submitted = 0;
    let overdue = 0;
    let pending = 0;

    for (const group of courseGroups) {
      const status = getGroupAssignmentStatus(assignment, group.id);
      if (status === 'Submitted') submitted += 1;
      else if (status === 'Overdue') overdue += 1;
      else pending += 1;
    }

    return {
      submissionType: 'group',
      unitLabel: totalAssigned === 1 ? 'group' : 'groups',
      unitLabelTitle: totalAssigned === 1 ? 'Group' : 'Groups',
      totalAssigned,
      submitted,
      pending,
      overdue,
      notSubmitted: totalAssigned - submitted,
      completionRate: calculatePercentage(submitted, totalAssigned),
    };
  }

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
    submissionType: 'individual',
    unitLabel: totalAssigned === 1 ? 'student' : 'students',
    unitLabelTitle: totalAssigned === 1 ? 'Student' : 'Students',
    totalAssigned,
    submitted,
    pending,
    overdue,
    notSubmitted: totalAssigned - submitted,
    completionRate: calculatePercentage(submitted, totalAssigned),
  };
}

/**
 * Professor/Admin-scoped dashboard metrics (only counts assignments created by adminId).
 */
export function getAdminStats(assignments, students, adminId, groups = []) {
  const ownAssignments = assignments.filter((a) => a.createdBy === adminId);
  let totalSubmissions = 0;
  let totalExpectedSubmissions = 0;

  for (const assignment of ownAssignments) {
    const stats = getAssignmentSubmissionStats(assignment, groups);
    totalSubmissions += stats.submitted;
    totalExpectedSubmissions += stats.totalAssigned;
  }

  const pendingSubmissions = Math.max(0, totalExpectedSubmissions - totalSubmissions);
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
 * Course-level metrics for a Professor view.
 */
export function getCourseStatsForProfessor(course, assignments = [], groups = []) {
  const courseAssignments = assignments.filter((a) => a.courseId === course.id);
  const courseGroups = getGroupsForCourse(groups, course.id);

  let totalSubmissions = 0;
  let totalExpected = 0;

  for (const assignment of courseAssignments) {
    const stats = getAssignmentSubmissionStats(assignment, groups);
    totalSubmissions += stats.submitted;
    totalExpected += stats.totalAssigned;
  }

  return {
    assignmentCount: courseAssignments.length,
    individualCount: courseAssignments.filter(
      (a) => getSubmissionType(a) === 'individual'
    ).length,
    groupAssignmentCount: courseAssignments.filter(
      (a) => getSubmissionType(a) === 'group'
    ).length,
    studentCount: course.enrolledStudentIds.length,
    groupCount: courseGroups.length,
    totalSubmissions,
    totalExpected,
    pendingSubmissions: Math.max(0, totalExpected - totalSubmissions),
    completionRate: calculatePercentage(totalSubmissions, totalExpected),
    assignments: courseAssignments,
    groups: courseGroups,
  };
}

/**
 * Course-level metrics for a Student view.
 */
export function getCourseStatsForStudent(course, assignments = [], studentId, groups = []) {
  const courseAssignments = assignments.filter(
    (a) =>
      a.courseId === course.id &&
      (a.assignedStudentIds?.includes(studentId) ||
        getSubmissionType(a) === 'group')
  );

  const stats = getStudentStats(courseAssignments, studentId, groups, [course]);
  const studentGroup = getStudentGroupInCourse(groups, course.id, studentId);

  return {
    ...stats,
    group: studentGroup,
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
