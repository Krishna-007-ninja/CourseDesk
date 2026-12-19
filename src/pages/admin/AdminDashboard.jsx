import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ClipboardList,
  Users,
  CheckCircle2,
  Clock,
  Plus,
  ArrowRight,
  FolderPlus,
} from 'lucide-react';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { StatCard } from '../../components/common/StatCard';
import { ProgressBar } from '../../components/common/ProgressBar';
import { Button } from '../../components/common/Button';
import { EmptyState } from '../../components/common/EmptyState';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { AssignmentTable } from '../../components/assignments/AssignmentTable';
import { AssignmentForm } from '../../components/assignments/AssignmentForm';
import { SubmissionTracker } from '../../components/assignments/SubmissionTracker';
import { useApp } from '../../context/AppContext';
import {
  getAdminStats,
  getAssignmentSubmissionStats,
} from '../../utils/calculations';

export function AdminDashboard() {
  const {
    currentUser,
    assignments,
    students,
    createAssignment,
    updateAssignment,
    deleteAssignment,
  } = useApp();

  const [formOpen, setFormOpen] = useState(false);
  const [editingAssignment, setEditingAssignment] = useState(null);
  const [deletingAssignment, setDeletingAssignment] = useState(null);
  const [trackingAssignmentId, setTrackingAssignmentId] = useState(null);

  const stats = useMemo(
    () => getAdminStats(assignments, students, currentUser.id),
    [assignments, students, currentUser.id]
  );

  const trackingAssignment = useMemo(
    () =>
      stats.assignments.find((a) => a.id === trackingAssignmentId) || null,
    [stats.assignments, trackingAssignmentId]
  );

  const handleOpenCreate = () => {
    setEditingAssignment(null);
    setFormOpen(true);
  };

  const handleOpenEdit = (assignment) => {
    setEditingAssignment(assignment);
    setFormOpen(true);
  };

  const handleFormSubmit = (values) => {
    if (editingAssignment) {
      return updateAssignment(editingAssignment.id, values);
    }
    return createAssignment(values);
  };

  return (
    <DashboardLayout title="Overview">
      <div className="space-y-6">
        {/* Heading */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-xl font-semibold tracking-tight text-[#172033] sm:text-2xl dark:text-[#F8FAFC]">
              Faculty Dashboard
            </h2>
            <p className="mt-1 text-sm text-[#64748B] dark:text-[#94A3B8]">
              Overview of coursework and submission progress for {currentUser.name}.
            </p>
          </div>
          <Button variant="primary" onClick={handleOpenCreate} className="self-start sm:self-auto">
            <Plus className="h-4 w-4" />
            <span>Create Assignment</span>
          </Button>
        </div>

        {/* Summary Cards */}
        <section
          aria-label="Admin statistics"
          className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4"
        >
          <StatCard
            label="Assignments Created"
            value={stats.totalAssignments}
            icon={ClipboardList}
            tone="primary"
          />
          <StatCard
            label="Total Students"
            value={stats.totalStudents}
            icon={Users}
            tone="neutral"
          />
          <StatCard
            label="Total Submissions"
            value={stats.totalSubmissions}
            icon={CheckCircle2}
            tone="success"
          />
          <StatCard
            label="Pending Submissions"
            value={stats.pendingSubmissions}
            icon={Clock}
            tone="warning"
          />
        </section>

        {/* Class Submission Progress */}
        <section className="rounded-xl border border-[#E5E7EB] bg-white p-5 dark:border-[#1E293B] dark:bg-[#0F172A]">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
            <div>
              <h3 className="text-sm font-semibold text-[#172033] dark:text-[#F8FAFC]">
                Overall Class Submission Progress
              </h3>
              <p className="mt-0.5 text-xs text-[#64748B] dark:text-[#94A3B8]">
                {stats.totalExpectedSubmissions === 0
                  ? 'Create an assignment to start tracking class completion.'
                  : `${stats.totalSubmissions} of ${stats.totalExpectedSubmissions} assigned submissions completed across ${stats.totalAssignments} assignment${stats.totalAssignments === 1 ? '' : 's'}.`}
              </p>
            </div>
            <span className="text-2xl font-semibold tabular-nums text-[#3730A3] dark:text-[#A5B4FC]">
              {stats.completionRate}%
            </span>
          </div>
          <ProgressBar
            value={stats.totalSubmissions}
            max={stats.totalExpectedSubmissions}
            size="lg"
            tone={
              stats.totalExpectedSubmissions > 0 &&
              stats.totalSubmissions === stats.totalExpectedSubmissions
                ? 'success'
                : 'primary'
            }
            className="mt-3"
          />

          {stats.assignments.length > 0 && (
            <div className="mt-5 grid grid-cols-1 gap-3 border-t border-[#F1F5F9] pt-4 sm:grid-cols-2 dark:border-[#1E293B]">
              {stats.assignments.slice(0, 4).map((assignment) => {
                const subStats = getAssignmentSubmissionStats(assignment);
                return (
                  <button
                    key={assignment.id}
                    type="button"
                    onClick={() => setTrackingAssignmentId(assignment.id)}
                    className="rounded-lg border border-[#E5E7EB] p-3 text-left transition-colors hover:border-[#CBD5E1] hover:bg-[#F8FAFC] dark:border-[#1E293B] dark:hover:border-[#334155] dark:hover:bg-[#1E293B]/40 cursor-pointer"
                  >
                    <ProgressBar
                      value={subStats.submitted}
                      max={subStats.totalAssigned}
                      size="sm"
                      label={assignment.title}
                      sublabel={`${subStats.submitted}/${subStats.totalAssigned} (${subStats.completionRate}%)`}
                    />
                  </button>
                );
              })}
            </div>
          )}
        </section>

        {/* Assignments Table */}
        <section className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-[17px] font-semibold tracking-tight text-[#172033] dark:text-[#F8FAFC]">
                Your Assignments
              </h3>
              <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
                Only assignments created by you are shown here.
              </p>
            </div>
            {stats.assignments.length > 0 && (
              <Link
                to="/admin/assignments"
                className="inline-flex items-center gap-1 text-xs font-medium text-[#3730A3] hover:underline dark:text-[#A5B4FC]"
              >
                <span>Manage all</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            )}
          </div>

          {stats.assignments.length === 0 ? (
            <EmptyState
              icon={FolderPlus}
              title="No assignments created yet"
              description="Create your first assignment to distribute coursework and monitor student submission progress."
              action={
                <Button variant="primary" size="sm" onClick={handleOpenCreate}>
                  <Plus className="h-3.5 w-3.5" />
                  <span>Create Assignment</span>
                </Button>
              }
            />
          ) : (
            <AssignmentTable
              assignments={stats.assignments}
              onViewSubmissions={(item) => setTrackingAssignmentId(item.id)}
              onEdit={handleOpenEdit}
              onDelete={(item) => setDeletingAssignment(item)}
            />
          )}
        </section>
      </div>

      <AssignmentForm
        isOpen={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditingAssignment(null);
        }}
        onSubmit={handleFormSubmit}
        students={students}
        initialAssignment={editingAssignment}
      />

      <SubmissionTracker
        assignment={trackingAssignment}
        students={students}
        isOpen={Boolean(trackingAssignment)}
        onClose={() => setTrackingAssignmentId(null)}
      />

      <ConfirmDialog
        isOpen={Boolean(deletingAssignment)}
        onClose={() => setDeletingAssignment(null)}
        onConfirm={() => {
          if (deletingAssignment) deleteAssignment(deletingAssignment.id);
        }}
        title="Delete Assignment"
        message={
          deletingAssignment
            ? `Are you sure you want to delete "${deletingAssignment.title}"? This will permanently remove the assignment and all associated submission records from student dashboards.`
            : 'Deleting this assignment will remove it from all associated student dashboards.'
        }
        confirmLabel="Delete Assignment"
        cancelLabel="Cancel"
        variant="danger"
      />
    </DashboardLayout>
  );
}
