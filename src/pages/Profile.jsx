import { Mail, Building2, Shield, RotateCcw, LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { DashboardLayout } from '../components/layout/DashboardLayout';
import { Avatar } from '../components/common/Avatar';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { useApp } from '../context/AppContext';
import { getAdminStats, getStudentStats } from '../utils/calculations';

export function Profile() {
  const { currentUser, assignments, students, logout, resetDemoData } = useApp();
  const navigate = useNavigate();
  const [confirmReset, setConfirmReset] = useState(false);

  if (!currentUser) return null;

  const isAdmin = currentUser.role === 'admin';
  const adminStats = isAdmin
    ? getAdminStats(assignments, students, currentUser.id)
    : null;
  const studentStats = !isAdmin
    ? getStudentStats(assignments, currentUser.id)
    : null;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <DashboardLayout title="Profile">
      <div className="mx-auto max-w-2xl space-y-6">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-[#172033] sm:text-2xl dark:text-[#F8FAFC]">
            Account Profile
          </h2>
          <p className="mt-1 text-sm text-[#64748B] dark:text-[#94A3B8]">
            Demo workspace identity and session controls.
          </p>
        </div>

        <section className="overflow-hidden rounded-xl border border-[#E5E7EB] bg-white dark:border-[#1E293B] dark:bg-[#0F172A]">
          <div className="flex flex-col gap-4 border-b border-[#E5E7EB] p-5 sm:flex-row sm:items-center sm:justify-between dark:border-[#1E293B]">
            <div className="flex items-center gap-4">
              <Avatar name={currentUser.name} role={currentUser.role} size="xl" />
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-lg font-semibold text-[#172033] dark:text-[#F8FAFC]">
                    {currentUser.name}
                  </h3>
                  <Badge variant={currentUser.role}>
                    {isAdmin ? 'Administrator' : 'Student'}
                  </Badge>
                </div>
                <p className="mt-0.5 text-sm text-[#64748B] dark:text-[#94A3B8]">
                  {currentUser.email}
                </p>
              </div>
            </div>
            <Button variant="secondary" size="sm" onClick={handleLogout}>
              <LogOut className="h-3.5 w-3.5" />
              <span>Log out</span>
            </Button>
          </div>

          <dl className="divide-y divide-[#E5E7EB] dark:divide-[#1E293B]">
            <div className="flex items-center justify-between gap-4 px-5 py-3.5">
              <dt className="flex items-center gap-2 text-xs font-medium text-[#64748B] dark:text-[#94A3B8]">
                <Mail className="h-3.5 w-3.5" />
                Email Address
              </dt>
              <dd className="text-sm text-[#172033] dark:text-[#F1F5F9]">
                {currentUser.email}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4 px-5 py-3.5">
              <dt className="flex items-center gap-2 text-xs font-medium text-[#64748B] dark:text-[#94A3B8]">
                <Building2 className="h-3.5 w-3.5" />
                Department
              </dt>
              <dd className="text-sm text-[#172033] dark:text-[#F1F5F9]">
                {currentUser.department || 'Academic Affairs'}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4 px-5 py-3.5">
              <dt className="flex items-center gap-2 text-xs font-medium text-[#64748B] dark:text-[#94A3B8]">
                <Shield className="h-3.5 w-3.5" />
                Account ID
              </dt>
              <dd className="font-mono text-xs text-[#475569] dark:text-[#CBD5E1]">
                {currentUser.id}
              </dd>
            </div>
          </dl>
        </section>

        <section className="rounded-xl border border-[#E5E7EB] bg-white p-5 dark:border-[#1E293B] dark:bg-[#0F172A]">
          <h3 className="text-sm font-semibold text-[#172033] dark:text-[#F8FAFC]">
            Workspace Summary
          </h3>
          {isAdmin ? (
            <div className="mt-3 grid grid-cols-2 gap-4 sm:grid-cols-3">
              <div>
                <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">Assignments Created</p>
                <p className="mt-1 text-lg font-semibold tabular-nums">{adminStats.totalAssignments}</p>
              </div>
              <div>
                <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">Total Submissions</p>
                <p className="mt-1 text-lg font-semibold tabular-nums">{adminStats.totalSubmissions}</p>
              </div>
              <div>
                <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">Class Completion</p>
                <p className="mt-1 text-lg font-semibold tabular-nums">{adminStats.completionRate}%</p>
              </div>
            </div>
          ) : (
            <div className="mt-3 grid grid-cols-2 gap-4 sm:grid-cols-3">
              <div>
                <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">Assigned Courses</p>
                <p className="mt-1 text-lg font-semibold tabular-nums">{studentStats.total}</p>
              </div>
              <div>
                <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">Submitted</p>
                <p className="mt-1 text-lg font-semibold tabular-nums">{studentStats.submitted}</p>
              </div>
              <div>
                <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">Completion Rate</p>
                <p className="mt-1 text-lg font-semibold tabular-nums">{studentStats.completionRate}%</p>
              </div>
            </div>
          )}
        </section>

        <section className="flex flex-col gap-3 rounded-xl border border-[#E5E7EB] bg-white p-5 sm:flex-row sm:items-center sm:justify-between dark:border-[#1E293B] dark:bg-[#0F172A]">
          <div>
            <h3 className="text-sm font-semibold text-[#172033] dark:text-[#F8FAFC]">
              Reset Demo Data
            </h3>
            <p className="mt-0.5 text-xs text-[#64748B] dark:text-[#94A3B8]">
              Restore seeded assignments and submission records in localStorage to their initial state.
            </p>
          </div>
          <Button variant="secondary" size="sm" onClick={() => setConfirmReset(true)}>
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset Data</span>
          </Button>
        </section>
      </div>

      <ConfirmDialog
        isOpen={confirmReset}
        onClose={() => setConfirmReset(false)}
        onConfirm={resetDemoData}
        title="Reset demo data?"
        message="This will restore all seeded assignments and submission statuses in localStorage. Any assignments you created or submissions you confirmed will be replaced."
        confirmLabel="Reset Data"
        variant="danger"
      />
    </DashboardLayout>
  );
}
