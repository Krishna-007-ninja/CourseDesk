export const STORAGE_KEYS = {
  USERS: 'coursedesk_users',
  COURSES: 'coursedesk_courses',
  GROUPS: 'coursedesk_groups',
  ASSIGNMENTS: 'coursedesk_assignments',
  SESSION: 'coursedesk_session',
  THEME: 'coursedesk_theme',
};

export function isStorageAvailable() {
  try {
    const testKey = '__coursedesk_storage_test__';
    window.localStorage.setItem(testKey, 'ok');
    window.localStorage.removeItem(testKey);
    return true;
  } catch {
    return false;
  }
}

export function readStorage(key, fallback = null) {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null || raw === undefined) {
      return { value: fallback, existed: false, error: null };
    }
    const parsed = JSON.parse(raw);
    return { value: parsed, existed: true, error: null };
  } catch {
    return {
      value: fallback,
      existed: false,
      error: `Stored data for "${key}" was corrupted and has been reset.`,
    };
  }
}

export function writeStorage(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return { ok: true, error: null };
  } catch {
    return {
      ok: false,
      error: 'Unable to save changes to browser storage.',
    };
  }
}

export function removeStorage(key) {
  try {
    window.localStorage.removeItem(key);
    return { ok: true, error: null };
  } catch {
    return { ok: false, error: 'Unable to clear browser storage.' };
  }
}

export function isValidUsersArray(data) {
  return (
    Array.isArray(data) &&
    data.length > 0 &&
    data.every(
      (user) =>
        user &&
        typeof user.id === 'string' &&
        typeof user.name === 'string' &&
        typeof user.email === 'string' &&
        (user.role === 'admin' ||
          user.role === 'professor' ||
          user.role === 'student')
    )
  );
}

export function isValidCoursesArray(data) {
  return (
    Array.isArray(data) &&
    data.every(
      (course) =>
        course &&
        typeof course.id === 'string' &&
        typeof course.code === 'string' &&
        typeof course.name === 'string' &&
        typeof course.professorId === 'string' &&
        Array.isArray(course.enrolledStudentIds)
    )
  );
}

export function isValidGroupsArray(data) {
  return (
    Array.isArray(data) &&
    data.every(
      (group) =>
        group &&
        typeof group.id === 'string' &&
        typeof group.courseId === 'string' &&
        typeof group.name === 'string' &&
        typeof group.leaderId === 'string' &&
        Array.isArray(group.memberIds)
    )
  );
}

export function isValidAssignmentsArray(data) {
  return (
    Array.isArray(data) &&
    data.every(
      (item) =>
        item &&
        typeof item.id === 'string' &&
        typeof item.title === 'string' &&
        typeof item.dueDate === 'string' &&
        typeof item.createdBy === 'string' &&
        Array.isArray(item.assignedStudentIds) &&
        item.submissions &&
        typeof item.submissions === 'object'
    )
  );
}
