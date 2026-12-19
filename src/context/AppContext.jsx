import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
} from 'react';
import { SEED_USERS, SEED_ASSIGNMENTS } from '../data/seedData';
import {
  STORAGE_KEYS,
  readStorage,
  writeStorage,
  removeStorage,
  isStorageAvailable,
  isValidUsersArray,
  isValidAssignmentsArray,
} from '../utils/storage';

const AppContext = createContext(null);

function loadInitialState() {
  const notices = [];

  if (!isStorageAvailable()) {
    return {
      users: SEED_USERS,
      assignments: SEED_ASSIGNMENTS,
      currentUser: null,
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
    users = storedUsers.value;
  } else {
    notices.push('Saved user data was invalid and has been restored to defaults.');
    writeStorage(STORAGE_KEYS.USERS, SEED_USERS);
  }

  // Assignments
  const storedAssignments = readStorage(STORAGE_KEYS.ASSIGNMENTS, null);
  let assignments = SEED_ASSIGNMENTS;
  if (!storedAssignments.existed) {
    if (storedAssignments.error) notices.push(storedAssignments.error);
    writeStorage(STORAGE_KEYS.ASSIGNMENTS, SEED_ASSIGNMENTS);
  } else if (isValidAssignmentsArray(storedAssignments.value)) {
    assignments = storedAssignments.value;
  } else {
    notices.push(
      'Saved assignment data was invalid and has been restored to defaults.'
    );
    writeStorage(STORAGE_KEYS.ASSIGNMENTS, SEED_ASSIGNMENTS);
  }

  // Session
  const storedSession = readStorage(STORAGE_KEYS.SESSION, null);
  let currentUser = null;
  if (storedSession.error) {
    notices.push(storedSession.error);
    removeStorage(STORAGE_KEYS.SESSION);
  } else if (storedSession.existed && storedSession.value?.userId) {
    const matched = users.find((u) => u.id === storedSession.value.userId);
    if (matched) {
      currentUser = matched;
    } else {
      notices.push('Your previous session is no longer valid. Please sign in again.');
      removeStorage(STORAGE_KEYS.SESSION);
    }
  }

  return {
    users,
    assignments,
    currentUser,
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
  const [assignments, setAssignments] = useState(initial.assignments);
  const [currentUser, setCurrentUser] = useState(initial.currentUser);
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

  // Listen for cross-tab localStorage updates so Admin & Student stay in sync
  useEffect(() => {
    function handleStorageChange(event) {
      if (event.key === STORAGE_KEYS.ASSIGNMENTS) {
        const next = readStorage(STORAGE_KEYS.ASSIGNMENTS, null);
        if (next.existed && isValidAssignmentsArray(next.value)) {
          setAssignments(next.value);
        }
      } else if (event.key === STORAGE_KEYS.USERS) {
        const next = readStorage(STORAGE_KEYS.USERS, null);
        if (next.existed && isValidUsersArray(next.value)) {
          setUsers(next.value);
        }
      } else if (event.key === STORAGE_KEYS.SESSION) {
        const next = readStorage(STORAGE_KEYS.SESSION, null);
        if (!next.existed || !next.value?.userId) {
          setCurrentUser(null);
        } else {
          const matched = users.find((u) => u.id === next.value.userId);
          setCurrentUser(matched || null);
        }
      }
    }
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, [users]);

  const showToast = useCallback((message, type = 'success') => {
    const id = Date.now();
    setToast({ id, message, type });
    window.setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
    }, 3200);
  }, []);

  const dismissToast = useCallback(() => setToast(null), []);
  const clearStorageNotice = useCallback(() => setStorageNotice(null), []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const login = useCallback(
    (userId) => {
      const targetUser = users.find((u) => u.id === userId);
      if (!targetUser) {
        return { ok: false, error: 'Selected account could not be found.' };
      }
      setCurrentUser(targetUser);
      const saved = writeStorage(STORAGE_KEYS.SESSION, {
        userId: targetUser.id,
        role: targetUser.role,
        loggedInAt: new Date().toISOString(),
      });
      if (!saved.ok) {
        setStorageNotice(saved.error);
      }
      showToast(`Signed in as ${targetUser.name}`, 'success');
      return { ok: true, user: targetUser };
    },
    [users, showToast]
  );

  const logout = useCallback(() => {
    setCurrentUser(null);
    removeStorage(STORAGE_KEYS.SESSION);
    showToast('Signed out of CourseDesk', 'info');
  }, [showToast]);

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

  const createAssignment = useCallback(
    (payload) => {
      if (!currentUser || currentUser.role !== 'admin') {
        return { ok: false, error: 'Only administrators can create assignments.' };
      }

      const uniqueIds = Array.from(new Set(payload.assignedStudentIds || []));
      const submissions = {};
      for (const studentId of uniqueIds) {
        submissions[studentId] = { status: 'Pending', submittedAt: null };
      }

      const newAssignment = {
        id: generateId('assignment'),
        title: payload.title.trim(),
        description: payload.description.trim(),
        dueDate: payload.dueDate,
        driveLink: payload.driveLink.trim(),
        createdBy: currentUser.id,
        createdAt: new Date().toISOString(),
        assignedStudentIds: uniqueIds,
        submissions,
      };

      persistAssignments((prev) => [newAssignment, ...prev]);
      showToast('Assignment created and distributed.', 'success');
      return { ok: true, assignment: newAssignment };
    },
    [currentUser, persistAssignments, showToast]
  );

  const updateAssignment = useCallback(
    (assignmentId, payload) => {
      if (!currentUser || currentUser.role !== 'admin') {
        return { ok: false, error: 'Only administrators can edit assignments.' };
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

      const uniqueIds = Array.from(new Set(payload.assignedStudentIds || []));

      persistAssignments((prev) =>
        prev.map((assignment) => {
          if (assignment.id !== assignmentId) return assignment;

          // Preserve submission statuses for retained students; init new as Pending; drop removed
          const nextSubmissions = {};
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

          return {
            ...assignment,
            title: payload.title.trim(),
            description: payload.description.trim(),
            dueDate: payload.dueDate,
            driveLink: payload.driveLink.trim(),
            assignedStudentIds: uniqueIds,
            submissions: nextSubmissions,
          };
        })
      );

      showToast('Assignment updated successfully.', 'success');
      return { ok: true };
    },
    [currentUser, assignments, persistAssignments, showToast]
  );

  const deleteAssignment = useCallback(
    (assignmentId) => {
      if (!currentUser || currentUser.role !== 'admin') {
        return { ok: false, error: 'Only administrators can delete assignments.' };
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

  const confirmSubmission = useCallback(
    (assignmentId) => {
      if (!currentUser || currentUser.role !== 'student') {
        return { ok: false, error: 'Only students can confirm submissions.' };
      }

      const target = assignments.find((a) => a.id === assignmentId);
      if (!target || !target.assignedStudentIds.includes(currentUser.id)) {
        return {
          ok: false,
          error: 'This assignment is not allocated to your account.',
        };
      }

      if (target.submissions?.[currentUser.id]?.status === 'Submitted') {
        return { ok: false, error: 'Assignment has already been submitted.' };
      }

      const submittedAt = new Date().toISOString();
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

      showToast('Submission confirmed.', 'success');
      return { ok: true };
    },
    [currentUser, assignments, persistAssignments, showToast]
  );

  const resetDemoData = useCallback(() => {
    setUsers(SEED_USERS);
    setAssignments(SEED_ASSIGNMENTS);
    writeStorage(STORAGE_KEYS.USERS, SEED_USERS);
    writeStorage(STORAGE_KEYS.ASSIGNMENTS, SEED_ASSIGNMENTS);
    showToast('Demo data restored to initial state.', 'info');
  }, [showToast]);

  const students = useMemo(
    () => users.filter((u) => u.role === 'student'),
    [users]
  );

  const admins = useMemo(
    () => users.filter((u) => u.role === 'admin'),
    [users]
  );

  const value = useMemo(
    () => ({
      users,
      students,
      admins,
      assignments,
      currentUser,
      theme,
      toggleTheme,
      storageNotice,
      clearStorageNotice,
      toast,
      showToast,
      dismissToast,
      login,
      logout,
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
      assignments,
      currentUser,
      theme,
      toggleTheme,
      storageNotice,
      clearStorageNotice,
      toast,
      showToast,
      dismissToast,
      login,
      logout,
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
