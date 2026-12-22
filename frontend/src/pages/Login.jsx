import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  ArrowRight,
  GraduationCap,
  ShieldCheck,
  Sun,
  Moon,
  AlertCircle,
  Eye,
  EyeOff,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Avatar } from '../components/common/Avatar';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { DEMO_PASSWORD, getRoleHome } from '../utils/auth';
import { validateLoginForm, validateRegisterForm } from '../utils/validation';

export function Login({ initialMode = 'login' }) {
  const {
    admins,
    students,
    login,
    loginWithCredentials,
    register,
    theme,
    toggleTheme,
    storageNotice,
    clearStorageNotice,
  } = useApp();
  const navigate = useNavigate();
  const location = useLocation();

  const [mode, setMode] = useState(
    location.pathname === '/register' ? 'register' : initialMode
  );
  const [showPassword, setShowPassword] = useState(false);
  const [showDemoAccounts, setShowDemoAccounts] = useState(false);
  const [demoTab, setDemoTab] = useState('admin');
  const [formError, setFormError] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});

  const [loginValues, setLoginValues] = useState({ email: '', password: '' });
  const [registerValues, setRegisterValues] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'student',
    department: '',
  });

  useEffect(() => {
    if (location.pathname === '/register') {
      setMode('register');
    } else if (location.pathname === '/login') {
      setMode('login');
    }
    setFormError(null);
    setFieldErrors({});
  }, [location.pathname]);

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setFormError(null);
    setFieldErrors({});
    navigate(nextMode === 'register' ? '/register' : '/login', { replace: true });
  };

  const handleLoginSubmit = (event) => {
    event.preventDefault();
    setFormError(null);
    const errors = validateLoginForm(loginValues);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    const result = loginWithCredentials(loginValues.email, loginValues.password);
    if (!result.ok) {
      setFormError(result.error);
      return;
    }
    navigate(getRoleHome(result.user), { replace: true });
  };

  const handleRegisterSubmit = (event) => {
    event.preventDefault();
    setFormError(null);
    const errors = validateRegisterForm(registerValues);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    const result = register(registerValues);
    if (!result.ok) {
      setFormError(result.error);
      return;
    }
    navigate(getRoleHome(result.user), { replace: true });
  };

  const handleQuickDemoLogin = (user) => {
    setFormError(null);
    const result = login(user.id);
    if (!result.ok) {
      setFormError(result.error);
      return;
    }
    navigate(getRoleHome(result.user), { replace: true });
  };

  const visibleDemoAccounts = demoTab === 'admin' ? admins : students;

  const inputBase =
    'w-full rounded-lg border bg-white px-3 py-2 text-sm text-[#172033] placeholder-[#94A3B8] transition-colors focus:border-[#3730A3] focus:outline-none dark:bg-[#0B1120] dark:text-[#F1F5F9] dark:placeholder-[#64748B]';
  const inputNormal = 'border-[#E5E7EB] dark:border-[#334155]';
  const inputError = 'border-[#DC2626] dark:border-[#EF4444]';

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#172033] dark:bg-[#0B1120] dark:text-[#F1F5F9]">
      <div className="mx-auto flex min-h-screen max-w-5xl flex-col px-4 py-6 sm:px-6">
        {/* Top bar */}
        <header className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#3730A3] text-white shadow-xs dark:bg-[#4F46E5]">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M4 6.5C4 5.67 4.67 5 5.5 5H11C12.1 5 13 5.9 13 7V19C13 18.45 12.55 18 12 18H5.5C4.67 18 4 17.33 4 16.5V6.5Z"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinejoin="round"
                />
                <path
                  d="M20 6.5C20 5.67 19.33 5 18.5 5H13C11.9 5 11 5.9 11 7V19C11 18.45 11.45 18 12 18H18.5C19.33 18 20 17.33 20 16.5V6.5Z"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <span className="text-sm font-semibold tracking-tight">CourseDesk</span>
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5E7EB] bg-white text-[#475569] transition-colors hover:bg-[#F8FAFC] dark:border-[#334155] dark:bg-[#0F172A] dark:text-[#CBD5E1] cursor-pointer"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </header>

        {/* Main centered panel */}
        <main className="flex flex-1 flex-col items-center justify-center py-8">
          <div className="w-full max-w-md">
            <div className="mb-6 text-center">
              <h1 className="text-2xl font-semibold tracking-tight text-[#172033] sm:text-[28px] dark:text-[#F8FAFC]">
                {mode === 'login' ? 'Sign in to CourseDesk' : 'Create your account'}
              </h1>
              <p className="mt-1.5 text-sm text-[#64748B] dark:text-[#94A3B8]">
                {mode === 'login'
                  ? 'Access your courses, assignments, and group submissions.'
                  : 'Register as a Student or Professor to get started.'}
              </p>
            </div>

            {storageNotice && (
              <div
                role="alert"
                className="mb-4 flex items-start gap-2 rounded-lg border border-[#FDE68A] bg-[#FFFBEB] px-3 py-2 text-xs text-[#92400E] dark:border-[#92400E] dark:bg-[#451A03]/50 dark:text-[#FCD34D]"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span className="flex-1">{storageNotice}</span>
                <button
                  type="button"
                  onClick={clearStorageNotice}
                  className="underline cursor-pointer"
                >
                  Dismiss
                </button>
              </div>
            )}

            <div className="overflow-hidden rounded-xl border border-[#E5E7EB] bg-white shadow-xs dark:border-[#1E293B] dark:bg-[#0F172A]">
              {/* Mode tabs */}
              <div
                role="tablist"
                aria-label="Authentication mode"
                className="grid grid-cols-2 border-b border-[#E5E7EB] bg-[#F8FAFC] p-1 dark:border-[#1E293B] dark:bg-[#0B1120]"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'login'}
                  onClick={() => switchMode('login')}
                  className={`rounded-lg py-2 text-xs font-medium transition-colors cursor-pointer ${
                    mode === 'login'
                      ? 'bg-white text-[#172033] shadow-xs dark:bg-[#1E293B] dark:text-[#F8FAFC]'
                      : 'text-[#64748B] hover:text-[#172033] dark:text-[#94A3B8] dark:hover:text-[#F1F5F9]'
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'register'}
                  onClick={() => switchMode('register')}
                  className={`rounded-lg py-2 text-xs font-medium transition-colors cursor-pointer ${
                    mode === 'register'
                      ? 'bg-white text-[#172033] shadow-xs dark:bg-[#1E293B] dark:text-[#F8FAFC]'
                      : 'text-[#64748B] hover:text-[#172033] dark:text-[#94A3B8] dark:hover:text-[#F1F5F9]'
                  }`}
                >
                  Register
                </button>
              </div>

              <div className="p-5">
                {formError && (
                  <div
                    role="alert"
                    className="mb-4 flex items-start gap-2 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-xs text-[#B91C1C] dark:border-[#7F1D1D] dark:bg-[#450A0A]/50 dark:text-[#FCA5A5]"
                  >
                    <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    <span>{formError}</span>
                  </div>
                )}

                {mode === 'login' ? (
                  <form onSubmit={handleLoginSubmit} noValidate className="space-y-4">
                    <div>
                      <label
                        htmlFor="login-email"
                        className="mb-1.5 block text-xs font-medium text-[#172033] dark:text-[#F1F5F9]"
                      >
                        Email address
                      </label>
                      <input
                        id="login-email"
                        type="email"
                        autoComplete="email"
                        value={loginValues.email}
                        onChange={(e) => {
                          setLoginValues((prev) => ({ ...prev, email: e.target.value }));
                          if (fieldErrors.email) {
                            setFieldErrors((prev) => ({ ...prev, email: undefined }));
                          }
                        }}
                        placeholder="sarah@coursedesk.demo"
                        className={`${inputBase} ${fieldErrors.email ? inputError : inputNormal}`}
                      />
                      {fieldErrors.email && (
                        <p className="mt-1 text-xs text-[#DC2626] dark:text-[#F87171]">
                          {fieldErrors.email}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="login-password"
                        className="mb-1.5 block text-xs font-medium text-[#172033] dark:text-[#F1F5F9]"
                      >
                        Password
                      </label>
                      <div className="relative">
                        <input
                          id="login-password"
                          type={showPassword ? 'text' : 'password'}
                          autoComplete="current-password"
                          value={loginValues.password}
                          onChange={(e) => {
                            setLoginValues((prev) => ({ ...prev, password: e.target.value }));
                            if (fieldErrors.password) {
                              setFieldErrors((prev) => ({ ...prev, password: undefined }));
                            }
                          }}
                          placeholder="Enter your password"
                          className={`${inputBase} pr-10 ${fieldErrors.password ? inputError : inputNormal}`}
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((prev) => !prev)}
                          aria-label={showPassword ? 'Hide password' : 'Show password'}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#172033] dark:text-[#94A3B8] cursor-pointer"
                        >
                          {showPassword ? (
                            <EyeOff className="h-4 w-4" />
                          ) : (
                            <Eye className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                      {fieldErrors.password && (
                        <p className="mt-1 text-xs text-[#DC2626] dark:text-[#F87171]">
                          {fieldErrors.password}
                        </p>
                      )}
                    </div>

                    <Button type="submit" variant="primary" className="w-full">
                      <span>Sign In</span>
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </form>
                ) : (
                  <form onSubmit={handleRegisterSubmit} noValidate className="space-y-3.5">
                    <div>
                      <span className="mb-1.5 block text-xs font-medium text-[#172033] dark:text-[#F1F5F9]">
                        Select Role <span className="text-[#DC2626]">*</span>
                      </span>
                      <div className="grid grid-cols-2 gap-2">
                        {[
                          { id: 'student', label: 'Student', icon: GraduationCap },
                          { id: 'professor', label: 'Professor', icon: ShieldCheck },
                        ].map(({ id, label, icon: Icon }) => {
                          const active = registerValues.role === id;
                          return (
                            <button
                              key={id}
                              type="button"
                              onClick={() =>
                                setRegisterValues((prev) => ({ ...prev, role: id }))
                              }
                              className={`flex items-center justify-center gap-2 rounded-lg border py-2 text-xs font-medium transition-colors cursor-pointer ${
                                active
                                  ? 'border-[#3730A3] bg-[#EEF2FF] text-[#3730A3] dark:border-[#6366F1] dark:bg-[#1E1B4B]/70 dark:text-[#A5B4FC]'
                                  : 'border-[#E5E7EB] text-[#475569] hover:bg-[#F8FAFC] dark:border-[#334155] dark:text-[#CBD5E1] dark:hover:bg-[#1E293B]'
                              }`}
                            >
                              <Icon className="h-3.5 w-3.5" />
                              <span>{label}</span>
                            </button>
                          );
                        })}
                      </div>
                      {fieldErrors.role && (
                        <p className="mt-1 text-xs text-[#DC2626] dark:text-[#F87171]">
                          {fieldErrors.role}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="register-name"
                        className="mb-1.5 block text-xs font-medium text-[#172033] dark:text-[#F1F5F9]"
                      >
                        Full Name <span className="text-[#DC2626]">*</span>
                      </label>
                      <input
                        id="register-name"
                        type="text"
                        autoComplete="name"
                        value={registerValues.name}
                        onChange={(e) => {
                          setRegisterValues((prev) => ({ ...prev, name: e.target.value }));
                          if (fieldErrors.name) {
                            setFieldErrors((prev) => ({ ...prev, name: undefined }));
                          }
                        }}
                        placeholder="e.g., Priya Sharma"
                        className={`${inputBase} ${fieldErrors.name ? inputError : inputNormal}`}
                      />
                      {fieldErrors.name && (
                        <p className="mt-1 text-xs text-[#DC2626] dark:text-[#F87171]">
                          {fieldErrors.name}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="register-email"
                        className="mb-1.5 block text-xs font-medium text-[#172033] dark:text-[#F1F5F9]"
                      >
                        Email address <span className="text-[#DC2626]">*</span>
                      </label>
                      <input
                        id="register-email"
                        type="email"
                        autoComplete="email"
                        value={registerValues.email}
                        onChange={(e) => {
                          setRegisterValues((prev) => ({ ...prev, email: e.target.value }));
                          if (fieldErrors.email) {
                            setFieldErrors((prev) => ({ ...prev, email: undefined }));
                          }
                        }}
                        placeholder="you@university.edu"
                        className={`${inputBase} ${fieldErrors.email ? inputError : inputNormal}`}
                      />
                      {fieldErrors.email && (
                        <p className="mt-1 text-xs text-[#DC2626] dark:text-[#F87171]">
                          {fieldErrors.email}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="register-department"
                        className="mb-1.5 block text-xs font-medium text-[#172033] dark:text-[#F1F5F9]"
                      >
                        Department <span className="text-[#94A3B8]">(optional)</span>
                      </label>
                      <input
                        id="register-department"
                        type="text"
                        value={registerValues.department}
                        onChange={(e) =>
                          setRegisterValues((prev) => ({
                            ...prev,
                            department: e.target.value,
                          }))
                        }
                        placeholder="e.g., Computer Science"
                        className={`${inputBase} ${inputNormal}`}
                      />
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="register-password"
                          className="mb-1.5 block text-xs font-medium text-[#172033] dark:text-[#F1F5F9]"
                        >
                          Password <span className="text-[#DC2626]">*</span>
                        </label>
                        <input
                          id="register-password"
                          type="password"
                          autoComplete="new-password"
                          value={registerValues.password}
                          onChange={(e) => {
                            setRegisterValues((prev) => ({
                              ...prev,
                              password: e.target.value,
                            }));
                            if (fieldErrors.password) {
                              setFieldErrors((prev) => ({
                                ...prev,
                                password: undefined,
                              }));
                            }
                          }}
                          placeholder="Min 6 chars"
                          className={`${inputBase} ${fieldErrors.password ? inputError : inputNormal}`}
                        />
                        {fieldErrors.password && (
                          <p className="mt-1 text-xs text-[#DC2626] dark:text-[#F87171]">
                            {fieldErrors.password}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="register-confirm"
                          className="mb-1.5 block text-xs font-medium text-[#172033] dark:text-[#F1F5F9]"
                        >
                          Confirm <span className="text-[#DC2626]">*</span>
                        </label>
                        <input
                          id="register-confirm"
                          type="password"
                          autoComplete="new-password"
                          value={registerValues.confirmPassword}
                          onChange={(e) => {
                            setRegisterValues((prev) => ({
                              ...prev,
                              confirmPassword: e.target.value,
                            }));
                            if (fieldErrors.confirmPassword) {
                              setFieldErrors((prev) => ({
                                ...prev,
                                confirmPassword: undefined,
                              }));
                            }
                          }}
                          placeholder="Repeat password"
                          className={`${inputBase} ${fieldErrors.confirmPassword ? inputError : inputNormal}`}
                        />
                        {fieldErrors.confirmPassword && (
                          <p className="mt-1 text-xs text-[#DC2626] dark:text-[#F87171]">
                            {fieldErrors.confirmPassword}
                          </p>
                        )}
                      </div>
                    </div>

                    <Button type="submit" variant="primary" className="w-full">
                      <span>Create Account</span>
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </form>
                )}
              </div>
            </div>

            {/* Quick Demo Accounts drawer (preserves Round 1 convenience) */}
            <div className="mt-4 overflow-hidden rounded-xl border border-[#E5E7EB] bg-white dark:border-[#1E293B] dark:bg-[#0F172A]">
              <button
                type="button"
                onClick={() => setShowDemoAccounts((prev) => !prev)}
                className="flex w-full items-center justify-between px-4 py-3 text-left text-xs font-medium text-[#475569] transition-colors hover:bg-[#F8FAFC] dark:text-[#CBD5E1] dark:hover:bg-[#1E293B]/60 cursor-pointer"
              >
                <span>
                  Demo accounts{' '}
                  <span className="font-normal text-[#94A3B8]">
                    (password: {DEMO_PASSWORD})
                  </span>
                </span>
                {showDemoAccounts ? (
                  <ChevronUp className="h-4 w-4 text-[#94A3B8]" />
                ) : (
                  <ChevronDown className="h-4 w-4 text-[#94A3B8]" />
                )}
              </button>

              {showDemoAccounts && (
                <div className="border-t border-[#E5E7EB] dark:border-[#1E293B]">
                  <div className="grid grid-cols-2 border-b border-[#E5E7EB] bg-[#F8FAFC] p-1 dark:border-[#1E293B] dark:bg-[#0B1120]">
                    <button
                      type="button"
                      onClick={() => setDemoTab('admin')}
                      className={`rounded-md py-1.5 text-xs font-medium cursor-pointer ${
                        demoTab === 'admin'
                          ? 'bg-white text-[#172033] shadow-xs dark:bg-[#1E293B] dark:text-[#F8FAFC]'
                          : 'text-[#64748B] dark:text-[#94A3B8]'
                      }`}
                    >
                      Professors ({admins.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setDemoTab('student')}
                      className={`rounded-md py-1.5 text-xs font-medium cursor-pointer ${
                        demoTab === 'student'
                          ? 'bg-white text-[#172033] shadow-xs dark:bg-[#1E293B] dark:text-[#F8FAFC]'
                          : 'text-[#64748B] dark:text-[#94A3B8]'
                      }`}
                    >
                      Students ({students.length})
                    </button>
                  </div>
                  <div className="max-h-60 divide-y divide-[#E5E7EB] overflow-y-auto dark:divide-[#1E293B]">
                    {visibleDemoAccounts.map((user) => (
                      <button
                        key={user.id}
                        type="button"
                        onClick={() => handleQuickDemoLogin(user)}
                        className="group flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left transition-colors hover:bg-[#F8FAFC] dark:hover:bg-[#1E293B]/60 cursor-pointer"
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <Avatar name={user.name} role={user.role} size="sm" />
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="truncate text-xs font-medium text-[#172033] dark:text-[#F1F5F9]">
                                {user.name}
                              </span>
                              <Badge variant={user.role}>
                                {user.role === 'admin' ? 'Professor' : 'Student'}
                              </Badge>
                            </div>
                            <p className="truncate text-[11px] text-[#64748B] dark:text-[#94A3B8]">
                              {user.email}
                            </p>
                          </div>
                        </div>
                        <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#94A3B8] group-hover:translate-x-0.5 group-hover:text-[#3730A3] dark:group-hover:text-[#A5B4FC]" />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </main>

        <footer className="text-center text-xs text-[#94A3B8]">
          CourseDesk &middot; Assignment &amp; Review Dashboard
        </footer>
      </div>
    </div>
  );
}
