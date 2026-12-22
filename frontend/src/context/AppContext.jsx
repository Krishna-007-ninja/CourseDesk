import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
} from 'react';
import {
  SEED_USERS,
  SEED_COURSES,
  SEED_GROUPS,
  SEED_ASSIGNMENTS,
} from '../data/seedData';
import {
  STORAGE_KEYS,
  readStorage,
  writeStorage,
  removeStorage,
  isStorageAvailable,
  isValidUsersArray,
  isValidCoursesArray,
  isValidGroupsArray,
  isValidAssignmentsArray,
} from '../utils/storage';
import {
  DEMO_PASSWORD,
  hashPassword,
  verifyPassword,
  createMockJwt,
  parseMockJwt,
  normalizeRole,
  isProfessor,
} from '../utils/auth';
import {
  getStudentGroupInCourse,
  getSubmissionType,
} from '../utils/calculations';

const AppContext = createContext(null);

const ROUND1_COURSE_MAP = {
  assignment_001: 'course_fe101',
  assignment_002: 'course_fe101',
  assignment_003: 'course_ui204',
  assignment_004: 'course_ui204',
  assignment_005: 'course_db201',
  assignment_006: 'course_db201',
};

function migrateUsers(users) {
  const defaultHash = hashPassword(DEMO_PASSWORD);
  let changed = false;
  const migrated = users.map((u) => {
    const normalizedRole = normalizeRole(u.role);
    if (!u.passwordHash || u.role !== normalizedRole) {
      changed = true;
      return {
        ...u,
        role: normalizedRole,
        passwordHash: u.passwordHash || defaultHash,
      };
    }
    return u;
  });
  return { users: migrated, changed };
}

function migrateAssignments(assignments, courses) {
  let changed = false;
  const courseByProfessor = {};
  for (const c of courses) {
    if (!courseByProfessor[c.professorId]) {
      courseByProfessor[c.professorId] = c.id;
    }
  }

  const migrated = assignments.map((a) => {
    const nextCourseId =
      a.courseId ||
      ROUND1_COURSE_MAP[a.id] ||
      courseByProfessor[a.createdBy] ||
      courses[0]?.id ||
      null;
    const nextType = a.submissionType === 'group' ? 'group' : 'individual';
    const nextOneDrive = a.oneDriveLink || a.driveLink || '';
    const nextDrive = a.driveLink || a.oneDriveLink || '';
    const nextGroupSubs = a.groupSubmissions || {};

    if (
      a.courseId !== nextCourseId ||
      a.submissionType !== nextType ||
      a.oneDriveLink !== nextOneDrive ||
      a.driveLink !== nextDrive ||
      !a.groupSubmissions
    ) {
      changed = true;
      return {
        ...a,
        courseId: nextCourseId,
        submissionType: nextType,
        oneDriveLink: nextOneDrive,
        driveLink: nextDrive,
        groupSubmissions: nextGroupSubs,
      };
    }
    return a;
  });

  return { assignments: migrated, changed };
}

function loadInitialState() {
  const notices = [];

  if (!isStorageAvailable()) {
    return {
      users: SEED_USERS,
      courses: SEED_COURSES,
      groups: SEED_GROUPS,
      assignments: SEED_ASSIGNMENTS,
      currentUser: null,
      sessionToken: null,
      sessionPayload: null,
      notice:
        'Browser localStorage is unavailable. Changes will only last for this session.',
    };
  }

  // Users
  const storedUsers = readStorage(STORAGE_KEYS.USERS, null);
  let users = SEED_USERS;
  if (!storedUsers.existed) {
    if (storedUsers.error) notices.push(storedUsers.error);
    writeStorage(STORAGE_KEYS.USERS, SEED_USERS);
  } else if (isValidUsersArray(storedUsers.value)) {
    const { users: migratedUsers, changed } = migrateUsers(storedUsers.value);
    users = migratedUsers;
    if (changed) writeStorage(STORAGE_KEYS.USERS, users);
  } else {
    notices.push('Saved user data was invalid and has been restored to defaults.');
    writeStorage(STORAGE_KEYS.USERS, SEED_USERS);
  }

  // Courses
  const storedCourses = readStorage(STORAGE_KEYS.COURSES, null);
  let courses = SEED_COURSES;
  if (!storedCourses.existed) {
    if (storedCourses.error) notices.push(storedCourses.error);
    writeStorage(STORAGE_KEYS.COURSES, SEED_COURSES);
  } else if (isValidCoursesArray(storedCourses.value)) {
    courses = storedCourses.value;
  } else {
    notices.push('Saved course data was invalid and has been restored to defaults.');
    writeStorage(STORAGE_KEYS.COURSES, SEED_COURSES);
  }

  // Groups
  const storedGroups = readStorage(STORAGE_KEYS.GROUPS, null);
  let groups = SEED_GROUPS;
  if (!storedGroups.existed) {
    if (storedGroups.error) notices.push(storedGroups.error);
    writeStorage(STORAGE_KEYS.GROUPS, SEED_GROUPS);
  } else if (isValidGroupsArray(storedGroups.value)) {
    groups = storedGroups.value;
  } else {
    notices.push('Saved group data was invalid and has been restored to defaults.');
    writeStorage(STORAGE_KEYS.GROUPS, SEED_GROUPS);
  }

  // Assignments
  const storedAssignments = readStorage(STORAGE_KEYS.ASSIGNMENTS, null);
  let assignments = SEED_ASSIGNMENTS;
  if (!storedAssignments.existed) {
    if (storedAssignments.error) notices.push(storedAssignments.error);
    writeStorage(STORAGE_KEYS.ASSIGNMENTS, SEED_ASSIGNMENTS);
  } else if (isValidAssignmentsArray(storedAssignments.value)) {
    const { assignments: migratedAssignments, changed } = migrateAssignments(
      storedAssignments.value,
      courses
    );
    assignments = migratedAssignments;
    if (changed) writeStorage(STORAGE_KEYS.ASSIGNMENTS, assignments);
  } else {
    notices.push(
      'Saved assignment data was invalid and has been restored to defaults.'
    );
    writeStorage(STORAGE_KEYS.ASSIGNMENTS, SEED_ASSIGNMENTS);
  }

  // Session (supports Round 2 simulated JWT token AND migrates valid Round 1 session)
  const storedSession = readStorage(STORAGE_KEYS.SESSION, null);
  let currentUser = null;
  let sessionToken = null;
  let sessionPayload = null;

  if (storedSession.error) {
    notices.push(storedSession.error);
    removeStorage(STORAGE_KEYS.SESSION);
  } else if (storedSession.existed && storedSession.value) {
    if (storedSession.value.token) {
      const payload = parseMockJwt(storedSession.value.token);
      if (payload) {
        const matched = users.find((u) => u.id === payload.sub);
        if (matched) {
          currentUser = matched;
          sessionToken = storedSession.value.token;
          sessionPayload = payload;
        } else {
          notices.push('Your previous session is no longer valid. Please sign in again.');
          removeStorage(STORAGE_KEYS.SESSION);
        }
      } else {
        notices.push('Your session token has expired or is invalid. Please sign in again.');
        removeStorage(STORAGE_KEYS.SESSION);
      }
    } else if (storedSession.value.userId) {
      // Seamless upgrade for an existing Round 1 session
      const matched = users.find((u) => u.id === storedSession.value.userId);
      if (matched) {
        const { token, payload } = createMockJwt(matched);
        currentUser = matched;
        sessionToken = token;
        sessionPayload = payload;
        writeStorage(STORAGE_KEYS.SESSION, {
          token,
          userId: matched.id,
          role: matched.role,
          loggedInAt: new Date().toISOString(),
        });
      } else {
        notices.push('Your previous session is no longer valid. Please sign in again.');
        removeStorage(STORAGE_KEYS.SESSION);
      }
    }
  }

  return {
    users,
    courses,
    groups,
    assignments,
    currentUser,
    sessionToken,
    sessionPayload,
    notice: notices.length > 0 ? notices.join(' ') : null,
  };
}

function generateId(prefix) {
  const timestamp = Date.now().toString(36);
  const random = Math.random().toString(36).slice(2, 6);
  return `${prefix}_${timestamp}_${random}`;
}

export function AppProvider({ children }) {
  const [initial] = useState(loadInitialState);
  const [users, setUsers] = useState(initial.users);
  const [courses, setCourses] = useState(initial.courses);
  const [groups, setGroups] = useState(initial.groups);
  const [assignments, setAssignments] = useState(initial.assignments);
  const [currentUser, setCurrentUser] = useState(initial.currentUser);
  const [sessionToken, setSessionToken] = useState(initial.sessionToken);
  const [sessionPayload, setSessionPayload] = useState(initial.sessionPayload);
  const [storageNotice, setStorageNotice] = useState(initial.notice);
  const [toast, setToast] = useState(null);
  const [theme, setTheme] = useState(() => {
    const stored = readStorage(STORAGE_KEYS.THEME, 'light');
    return stored.value === 'dark' ? 'dark' : 'light';
  });

  // Sync dark mode class to <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    writeStorage(STORAGE_KEYS.THEME, theme);
  }, [theme]);

  // Listen for cross-tab localStorage updates so Professor & Student tabs stay in sync
  useEffect(() => {
    function handleStorageChange(event) {
      if (event.key === STORAGE_KEYS.ASSIGNMENTS) {
        const next = readStorage(STORAGE_KEYS.ASSIGNMENTS, null);
        if (next.existed && isValidAssignmentsArray(next.value)) {
          setAssignments(next.value);
        }
      } else if (event.key === STORAGE_KEYS.COURSES) {
        const next = readStorage(STORAGE_KEYS.COURSES, null);
        if (next.existed && isValidCoursesArray(next.value)) {
          setCourses(next.value);
        }
      } else if (event.key === STORAGE_KEYS.GROUPS) {
        const next = readStorage(STORAGE_KEYS.GROUPS, null);
        if (next.existed && isValidGroupsArray(next.value)) {
          setGroups(next.value);
        }
      } else if (event.key === STORAGE_KEYS.USERS) {
        const next = readStorage(STORAGE_KEYS.USERS, null);
        if (next.existed && isValidUsersArray(next.value)) {
          setUsers(next.value);
        }
      } else if (event.key === STORAGE_KEYS.SESSION) {
        const next = readStorage(STORAGE_KEYS.SESSION, null);
        if (!next.existed || !next.value?.token) {
          setCurrentUser(null);
          setSessionToken(null);
          setSessionPayload(null);
        } else {
          const payload = parseMockJwt(next.value.token);
          const matched = payload && users.find((u) => u.id === payload.sub);
          setCurrentUser(matched || null);
          setSessionToken(matched ? next.value.token : null);
          setSessionPayload(matched ? payload : null);
        }
      }
    }
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, [users]);

  const showToast = useCallback((message, type = 'success') => {
    const id = Date.now() + Math.random();
    setToast({ id, message, type });
    window.setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
    }, 3400);
  }, []);

  const dismissToast = useCallback(() => setToast(null), []);
  const clearStorageNotice = useCallback(() => setStorageNotice(null), []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const createSessionForUser = useCallback((user) => {
    const { token, payload } = createMockJwt(user);
    setCurrentUser(user);
    setSessionToken(token);
    setSessionPayload(payload);
    const saved = writeStorage(STORAGE_KEYS.SESSION, {
      token,
      userId: user.id,
      role: user.role,
      loggedInAt: new Date().toISOString(),
    });
    if (!saved.ok) {
      setStorageNotice(saved.error);
    }
    return token;
  }, []);

  // Round 1 compatible quick login by user ID
  const login = useCallback(
    (userId) => {
      const targetUser = users.find((u) => u.id === userId);
      if (!targetUser) {
        return { ok: false, error: 'Selected account could not be found.' };
      }
      createSessionForUser(targetUser);
      showToast(`Signed in as ${targetUser.name}`, 'success');
      return { ok: true, user: targetUser };
    },
    [users, createSessionForUser, showToast]
  );

  // Round 2 credential-based login
  const loginWithCredentials = useCallback(
    (email, password) => {
      const normalizedEmail = (email || '').trim().toLowerCase();
      const targetUser = users.find(
        (u) => u.email.toLowerCase() === normalizedEmail
      );
      if (!targetUser) {
        return {
          ok: false,
          error: 'No account found with that email address.',
        };
      }
      if (!verifyPassword(password, targetUser.passwordHash)) {
        return {
          ok: false,
          error: 'Incorrect password. For seeded demo accounts, use "password123".',
        };
      }
      createSessionForUser(targetUser);
      showToast(`Welcome back, ${targetUser.name}!`, 'success');
      return { ok: true, user: targetUser };
    },
    [users, createSessionForUser, showToast]
  );

  // Round 2 registration
  const register = useCallback(
    ({ name, email, password, role, department }) => {
      const normalizedEmail = (email || '').trim().toLowerCase();
      const existing = users.find(
        (u) => u.email.toLowerCase() === normalizedEmail
      );
      if (existing) {
        return {
          ok: false,
          error: 'An account with this email address already exists.',
        };
      }

      const canonicalRole = normalizeRole(role);
      const newUser = {
        id: generateId(canonicalRole === 'admin' ? 'prof' : 'student'),
        name: name.trim(),
        email: normalizedEmail,
        role: canonicalRole,
        department:
          department?.trim() ||
          (canonicalRole === 'admin' ? 'Academic Faculty' : 'Computer Science'),
        passwordHash: hashPassword(password),
        createdAt: new Date().toISOString(),
      };

      const nextUsers = [...users, newUser];
      setUsers(nextUsers);
      const savedUsers = writeStorage(STORAGE_KEYS.USERS, nextUsers);
      if (!savedUsers.ok) {
        setStorageNotice(savedUsers.error);
      }

      // Auto-enroll newly registered students in existing courses so they can start right away
      if (canonicalRole === 'student') {
        setCourses((prev) => {
          const nextCourses = prev.map((course) =>
            course.enrolledStudentIds.includes(newUser.id)
              ? course
              : {
                  ...course,
                  enrolledStudentIds: [...course.enrolledStudentIds, newUser.id],
                }
          );
          writeStorage(STORAGE_KEYS.COURSES, nextCourses);
          return nextCourses;
        });
      }

      createSessionForUser(newUser);
      showToast(`Account created! Signed in as ${newUser.name}.`, 'success');
      return { ok: true, user: newUser };
    },
    [users, createSessionForUser, showToast]
  );

  const logout = useCallback(() => {
    setCurrentUser(null);
    setSessionToken(null);
    setSessionPayload(null);
    removeStorage(STORAGE_KEYS.SESSION);
    showToast('Signed out of CourseDesk', 'info');
  }, [showToast]);

  const persistCourses = useCallback((updater) => {
    setCourses((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      const result = writeStorage(STORAGE_KEYS.COURSES, next);
      if (!result.ok) {
        setStorageNotice(result.error);
      }
      return next;
    });
  }, []);

  const persistGroups = useCallback((updater) => {
    setGroups((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      const result = writeStorage(STORAGE_KEYS.GROUPS, next);
      if (!result.ok) {
        setStorageNotice(result.error);
      }
      return next;
    });
  }, []);

  const persistAssignments = useCallback((updater) => {
    setAssignments((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      const result = writeStorage(STORAGE_KEYS.ASSIGNMENTS, next);
      if (!result.ok) {
        setStorageNotice(result.error);
      }
      return next;
    });
  }, []);

  const createCourse = useCallback(
    (payload) => {
      if (!currentUser || !isProfessor(currentUser)) {
        return { ok: false, error: 'Only professors can create courses.' };
      }

      const enrolledIds = Array.isArray(payload.enrolledStudentIds)
        ? Array.from(new Set(payload.enrolledStudentIds))
        : users.filter((u) => u.role === 'student').map((s) => s.id);

      const newCourse = {
        id: generateId('course'),
        code: payload.code.trim().toUpperCase(),
        name: payload.name.trim(),
        description: payload.description.trim(),
        semester: payload.semester?.trim() || 'Fall 2026',
        professorId: currentUser.id,
        enrolledStudentIds: enrolledIds,
        createdAt: new Date().toISOString(),
      };

      persistCourses((prev) => [newCourse, ...prev]);
      showToast(`Course "${newCourse.code}: ${newCourse.name}" created.`, 'success');
      return { ok: true, course: newCourse };
    },
    [currentUser, users, persistCourses, showToast]
  );

  const createAssignment = useCallback(
    (payload) => {
      if (!currentUser || !isProfessor(currentUser)) {
        return { ok: false, error: 'Only professors can create assignments.' };
      }

      const course = payload.courseId
        ? courses.find((c) => c.id === payload.courseId)
        : courses.find((c) => c.professorId === currentUser.id);

      if (payload.courseId && course && course.professorId !== currentUser.id) {
        return {
          ok: false,
          error: 'You can only add assignments to your own courses.',
        };
      }

      const submissionType =
        payload.submissionType === 'group' ? 'group' : 'individual';
      const rawLink = (payload.oneDriveLink || payload.driveLink || '').trim();

      const uniqueIds =
        submissionType === 'group'
          ? Array.from(
              new Set(
                course?.enrolledStudentIds || payload.assignedStudentIds || []
              )
            )
          : Array.from(new Set(payload.assignedStudentIds || []));

      const submissions = {};
      if (submissionType === 'individual') {
        for (const studentId of uniqueIds) {
          submissions[studentId] = { status: 'Pending', submittedAt: null };
        }
      }

      const newAssignment = {
        id: generateId('assignment'),
        courseId: course?.id || null,
        submissionType,
        title: payload.title.trim(),
        description: payload.description.trim(),
        dueDate: payload.dueDate,
        oneDriveLink: rawLink,
        driveLink: rawLink,
        createdBy: currentUser.id,
        createdAt: new Date().toISOString(),
        assignedStudentIds: uniqueIds,
        submissions,
        groupSubmissions: {},
      };

      persistAssignments((prev) => [newAssignment, ...prev]);
      showToast('Assignment created and distributed.', 'success');
      return { ok: true, assignment: newAssignment };
    },
    [currentUser, courses, persistAssignments, showToast]
  );

  const updateAssignment = useCallback(
    (assignmentId, payload) => {
      if (!currentUser || !isProfessor(currentUser)) {
        return { ok: false, error: 'Only professors can edit assignments.' };
      }

      const target = assignments.find((a) => a.id === assignmentId);
      if (!target) {
        return { ok: false, error: 'Assignment not found.' };
      }
      if (target.createdBy !== currentUser.id) {
        return {
          ok: false,
          error: 'You can only edit assignments you created.',
        };
      }

      const nextCourseId = payload.courseId || target.courseId;
      const targetCourse = courses.find((c) => c.id === nextCourseId);
      const nextType =
        payload.submissionType === 'group'
          ? 'group'
          : payload.submissionType === 'individual'
            ? 'individual'
            : getSubmissionType(target);
      const rawLink = (
        payload.oneDriveLink ||
        payload.driveLink ||
        target.oneDriveLink ||
        target.driveLink ||
        ''
      ).trim();

      const uniqueIds =
        nextType === 'group'
          ? Array.from(
              new Set(
                targetCourse?.enrolledStudentIds ||
                  payload.assignedStudentIds ||
                  target.assignedStudentIds ||
                  []
              )
            )
          : Array.from(new Set(payload.assignedStudentIds || []));

      persistAssignments((prev) =>
        prev.map((assignment) => {
          if (assignment.id !== assignmentId) return assignment;

          // Preserve submission statuses for retained students; init new as Pending; drop removed
          const nextSubmissions = {};
          if (nextType === 'individual') {
            for (const studentId of uniqueIds) {
              if (assignment.submissions?.[studentId]) {
                nextSubmissions[studentId] = assignment.submissions[studentId];
              } else {
                nextSubmissions[studentId] = {
                  status: 'Pending',
                  submittedAt: null,
                };
              }
            }
          }

          return {
            ...assignment,
            courseId: nextCourseId,
            submissionType: nextType,
            title: payload.title.trim(),
            description: payload.description.trim(),
            dueDate: payload.dueDate,
            oneDriveLink: rawLink,
            driveLink: rawLink,
            assignedStudentIds: uniqueIds,
            submissions:
              nextType === 'individual' ? nextSubmissions : assignment.submissions || {},
            groupSubmissions: assignment.groupSubmissions || {},
          };
        })
      );

      showToast('Assignment updated successfully.', 'success');
      return { ok: true };
    },
    [currentUser, assignments, courses, persistAssignments, showToast]
  );

  const deleteAssignment = useCallback(
    (assignmentId) => {
      if (!currentUser || !isProfessor(currentUser)) {
        return { ok: false, error: 'Only professors can delete assignments.' };
      }

      const target = assignments.find((a) => a.id === assignmentId);
      if (!target) {
        return { ok: false, error: 'Assignment not found.' };
      }
      if (target.createdBy !== currentUser.id) {
        return {
          ok: false,
          error: 'You can only delete assignments you created.',
        };
      }

      persistAssignments((prev) => prev.filter((a) => a.id !== assignmentId));
      showToast('Assignment deleted.', 'success');
      return { ok: true };
    },
    [currentUser, assignments, persistAssignments, showToast]
  );

  // Course-based Group Management
  const createGroup = useCallback(
    (courseId, name) => {
      if (!currentUser || currentUser.role !== 'student') {
        return { ok: false, error: 'Only students can create groups.' };
      }

      const course = courses.find((c) => c.id === courseId);
      if (!course) {
        return { ok: false, error: 'Course not found.' };
      }
      if (!course.enrolledStudentIds.includes(currentUser.id)) {
        return { ok: false, error: 'You are not enrolled in this course.' };
      }

      const existingGroup = getStudentGroupInCourse(
        groups,
        courseId,
        currentUser.id
      );
      if (existingGroup) {
        return {
          ok: false,
          error: `You are already a member of "${existingGroup.name}" in this course.`,
        };
      }

      const trimmedName = (name || '').trim();
      const duplicateName = groups.some(
        (g) =>
          g.courseId === courseId &&
          g.name.toLowerCase() === trimmedName.toLowerCase()
      );
      if (duplicateName) {
        return {
          ok: false,
          error: 'A group with that name already exists in this course.',
        };
      }

      const newGroup = {
        id: generateId('group'),
        courseId,
        name: trimmedName,
        leaderId: currentUser.id,
        memberIds: [currentUser.id],
        createdAt: new Date().toISOString(),
      };

      persistGroups((prev) => [...prev, newGroup]);
      showToast(`Group "${newGroup.name}" created. You are the group leader.`, 'success');
      return { ok: true, group: newGroup };
    },
    [currentUser, courses, groups, persistGroups, showToast]
  );

  const joinGroup = useCallback(
    (groupId) => {
      if (!currentUser || currentUser.role !== 'student') {
        return { ok: false, error: 'Only students can join groups.' };
      }

      const targetGroup = groups.find((g) => g.id === groupId);
      if (!targetGroup) {
        return { ok: false, error: 'Group not found.' };
      }

      const course = courses.find((c) => c.id === targetGroup.courseId);
      if (!course || !course.enrolledStudentIds.includes(currentUser.id)) {
        return { ok: false, error: 'You are not enrolled in this course.' };
      }

      const existingGroup = getStudentGroupInCourse(
        groups,
        targetGroup.courseId,
        currentUser.id
      );
      if (existingGroup) {
        return {
          ok: false,
          error: `You already belong to "${existingGroup.name}" in this course. You cannot join multiple groups in the same course.`,
        };
      }

      persistGroups((prev) =>
        prev.map((group) => {
          if (group.id !== groupId) return group;
          return {
            ...group,
            memberIds: Array.from(new Set([...group.memberIds, currentUser.id])),
          };
        })
      );

      showToast(`Joined "${targetGroup.name}".`, 'success');
      return { ok: true };
    },
    [currentUser, courses, groups, persistGroups, showToast]
  );

  const leaveGroup = useCallback(
    (groupId) => {
      if (!currentUser || currentUser.role !== 'student') {
        return { ok: false, error: 'Only students can leave groups.' };
      }

      const targetGroup = groups.find((g) => g.id === groupId);
      if (!targetGroup || !targetGroup.memberIds.includes(currentUser.id)) {
        return { ok: false, error: 'You are not a member of this group.' };
      }

      // Preserve acknowledgement integrity: block leaving if group already acknowledged an assignment
      const hasAcknowledgement = assignments.some(
        (a) =>
          a.courseId === targetGroup.courseId &&
          a.groupSubmissions?.[groupId]?.status === 'Submitted'
      );
      if (hasAcknowledgement) {
        return {
          ok: false,
          error:
            'You cannot leave this group because it already has an acknowledged assignment submission.',
        };
      }

      persistGroups((prev) => {
        const remaining = targetGroup.memberIds.filter(
          (id) => id !== currentUser.id
        );
        if (remaining.length === 0) {
          return prev.filter((g) => g.id !== groupId);
        }
        return prev.map((g) => {
          if (g.id !== groupId) return g;
          return {
            ...g,
            memberIds: remaining,
            leaderId:
              g.leaderId === currentUser.id ? remaining[0] : g.leaderId,
          };
        });
      });

      showToast(`Left "${targetGroup.name}".`, 'info');
      return { ok: true };
    },
    [currentUser, groups, assignments, persistGroups, showToast]
  );

  // Handles both Individual student acknowledgement AND Group leader acknowledgement
  const confirmSubmission = useCallback(
    (assignmentId) => {
      if (!currentUser || currentUser.role !== 'student') {
        return { ok: false, error: 'Only students can confirm submissions.' };
      }

      const target = assignments.find((a) => a.id === assignmentId);
      if (!target) {
        return { ok: false, error: 'Assignment not found.' };
      }

      const type = getSubmissionType(target);
      const submittedAt = new Date().toISOString();

      if (type === 'group') {
        const group = getStudentGroupInCourse(
          groups,
          target.courseId,
          currentUser.id
        );
        if (!group) {
          return {
            ok: false,
            error:
              'You are not part of any group. Create or join one to submit this assignment.',
          };
        }
        if (group.leaderId !== currentUser.id) {
          return {
            ok: false,
            error: 'Only the group leader can acknowledge a group assignment.',
          };
        }
        if (target.groupSubmissions?.[group.id]?.status === 'Submitted') {
          return {
            ok: false,
            error: 'This assignment has already been acknowledged by your group.',
          };
        }

        persistAssignments((prev) =>
          prev.map((assignment) => {
            if (assignment.id !== assignmentId) return assignment;
            return {
              ...assignment,
              groupSubmissions: {
                ...(assignment.groupSubmissions || {}),
                [group.id]: {
                  status: 'Submitted',
                  submittedAt,
                  acknowledgedBy: currentUser.id,
                  acknowledgedByName: currentUser.name,
                },
              },
            };
          })
        );

        showToast(
          `Group submission acknowledged for "${group.name}".`,
          'success'
        );
        return { ok: true };
      }

      // Individual assignment
      if (!target.assignedStudentIds.includes(currentUser.id)) {
        return {
          ok: false,
          error: 'This assignment is not allocated to your account.',
        };
      }

      if (target.submissions?.[currentUser.id]?.status === 'Submitted') {
        return { ok: false, error: 'Assignment has already been submitted.' };
      }

      persistAssignments((prev) =>
        prev.map((assignment) => {
          if (assignment.id !== assignmentId) return assignment;
          return {
            ...assignment,
            submissions: {
              ...assignment.submissions,
              [currentUser.id]: {
                status: 'Submitted',
                submittedAt,
              },
            },
          };
        })
      );

      showToast('Submission acknowledged.', 'success');
      return { ok: true };
    },
    [currentUser, assignments, groups, persistAssignments, showToast]
  );

  const resetDemoData = useCallback(() => {
    setUsers(SEED_USERS);
    setCourses(SEED_COURSES);
    setGroups(SEED_GROUPS);
    setAssignments(SEED_ASSIGNMENTS);
    writeStorage(STORAGE_KEYS.USERS, SEED_USERS);
    writeStorage(STORAGE_KEYS.COURSES, SEED_COURSES);
    writeStorage(STORAGE_KEYS.GROUPS, SEED_GROUPS);
    writeStorage(STORAGE_KEYS.ASSIGNMENTS, SEED_ASSIGNMENTS);
    showToast('Demo data restored to initial state.', 'info');
  }, [showToast]);

  const students = useMemo(
    () => users.filter((u) => u.role === 'student'),
    [users]
  );

  const admins = useMemo(
    () => users.filter((u) => isProfessor(u)),
    [users]
  );

  const isSessionValid = useMemo(() => {
    if (!currentUser || !sessionToken) return false;
    return Boolean(parseMockJwt(sessionToken));
  }, [currentUser, sessionToken]);

  const value = useMemo(
    () => ({
      users,
      students,
      admins,
      courses,
      groups,
      assignments,
      currentUser,
      sessionToken,
      sessionPayload,
      isSessionValid,
      theme,
      toggleTheme,
      storageNotice,
      clearStorageNotice,
      toast,
      showToast,
      dismissToast,
      login,
      loginWithCredentials,
      register,
      logout,
      createCourse,
      createGroup,
      joinGroup,
      leaveGroup,
      createAssignment,
      updateAssignment,
      deleteAssignment,
      confirmSubmission,
      resetDemoData,
    }),
    [
      users,
      students,
      admins,
      courses,
      groups,
      assignments,
      currentUser,
      sessionToken,
      sessionPayload,
      isSessionValid,
      theme,
      toggleTheme,
      storageNotice,
      clearStorageNotice,
      toast,
      showToast,
      dismissToast,
      login,
      loginWithCredentials,
      register,
      logout,
      createCourse,
      createGroup,
      joinGroup,
      leaveGroup,
      createAssignment,
      updateAssignment,
      deleteAssignment,
      confirmSubmission,
      resetDemoData,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
