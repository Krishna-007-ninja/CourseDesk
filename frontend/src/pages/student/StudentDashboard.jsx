import { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  CheckCircle2,
  Clock,
  AlertTriangle,
  ArrowRight,
  Inbox,
} from 'lucide-react';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { StatCard } from '../../components/common/StatCard';
import { ProgressBar } from '../../components/common/ProgressBar';
import { EmptyState } from '../../components/common/EmptyState';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { CourseCard } from '../../components/courses/CourseCard';
import { AssignmentCard } from '../../components/assignments/AssignmentCard';
import { AssignmentDetailsModal } from '../../components/assignments/AssignmentDetailsModal';
import { useApp } from '../../context/AppContext';
import {
  getStudentStats,
  getStudentAssignmentStatus,
  getCourseStatsForStudent,
  getSubmissionType,
} from '../../utils/calculations';

export function StudentDashboard() {
  const { currentUser, courses, groups, assignments, admins, confirmSubmission } =
    useApp();
  const navigate = useNavigate();
  const [selectedAssignmentId, setSelectedAssignmentId] = useState(null);
  const [submitTarget, setSubmitTarget] = useState(null);

  const enrolledCourses = useMemo(
    () => courses.filter((c) => c.enrolledStudentIds.includes(currentUser.id)),
    [courses, currentUser.id]
  );

  const stats = useMemo(
    () => getStudentStats(assignments, currentUser.id, groups, enrolledCourses),
    [assignments, currentUser.id, groups, enrolledCourses]
  );

  const adminMap = useMemo(() => {
    const map = {};
    for (const admin of admins) map[admin.id] = admin.name;
    return map;
  }, [admins]);

  const courseMap = useMemo(() => {
    const map = {};
    for (const course of courses) map[course.id] = course;
    return map;
  }, [courses]);

  // Prioritize overdue first, then pending soonest-due, then submitted
  const prioritizedAssignments = useMemo(() => {
    const rank = { Overdue: 0, Pending: 1, Submitted: 2 };
    return [...stats.assignments]
      .sort((a, b) => {
        const statusA = getStudentAssignmentStatus(a, currentUser.id, groups);
        const statusB = getStudentAssignmentStatus(b, currentUser.id, groups);
        if (rank[statusA] !== rank[statusB]) {
          return rank[statusA] - rank[statusB];
        }
        return a.dueDate.localeCompare(b.dueDate);
      })
      .slice(0, 4);
  }, [stats.assignments, currentUser.id, groups]);

  const selectedAssignment = useMemo(
    () => assignments.find((a) => a.id === selectedAssignmentId) || null,
    [assignments, selectedAssignmentId]
  );

  const firstName = currentUser.name.split(' ')[0];

  const handleOpenGroupActions = (assignment) => {
    if (assignment?.courseId) {
      navigate(`/student/courses/${assignment.courseId}`);
    }
  };

  return (
    <DashboardLayout title="Overview">
      <div className="space-y-6">
        {/* Heading */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-xl font-semibold tracking-tight text-[#172033] sm:text-2xl dark:text-[#F8FAFC]">
              Welcome back, {firstName}
            </h2>
            <p className="mt-1 text-sm text-[#64748B] dark:text-[#94A3B8]">
              Explore your enrolled courses, manage groups, and track assignment deadlines.
            </p>
          </div>
          <Link
            to="/student/assignments"
            className="inline-flex h-9 items-center gap-1.5 self-start rounded-lg border border-[#E5E7EB] bg-white px-3.5 text-sm font-medium text-[#172033] transition-colors hover:bg-[#F8FAFC] sm:self-auto dark:border-[#334155] dark:bg-[#0F172A] dark:text-[#F1F5F9] dark:hover:bg-[#1E293B]"
          >
            <span>All Assignments</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {/* Summary Cards */}
        <section
          aria-label="Assignment summary"
          className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4"
        >
          <StatCard
            label="Total Assignments"
            value={stats.total}
            icon={BookOpen}
            tone="primary"
          />
          <StatCard
            label="Submitted"
            value={stats.submitted}
            icon={CheckCircle2}
            tone="success"
          />
          <StatCard
            label="Pending"
            value={stats.pending}
            icon={Clock}
            tone="warning"
          />
          <StatCard
            label="Overdue"
            value={stats.overdue}
            icon={AlertTriangle}
            tone="danger"
          />
        </section>

        {/* Progress Overview */}
        <section className="rounded-xl border border-[#E5E7EB] bg-white p-5 dark:border-[#1E293B] dark:bg-[#0F172A]">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
            <div>
              <h3 className="text-sm font-semibold text-[#172033] dark:text-[#F8FAFC]">
                Overall Submission Progress
              </h3>
              <p className="mt-0.5 text-xs text-[#64748B] dark:text-[#94A3B8]">
                {stats.total === 0
                  ? 'No assignments allocated yet.'
                  : `${stats.submitted} of ${stats.total} assignments submitted — ${stats.completionRate}% complete`}
              </p>
            </div>
            <span className="text-2xl font-semibold tabular-nums text-[#3730A3] dark:text-[#A5B4FC]">
              {stats.completionRate}%
            </span>
          </div>
          <ProgressBar
            value={stats.submitted}
            max={stats.total}
            size="lg"
            tone={
              stats.total > 0 && stats.submitted === stats.total
                ? 'success'
                : 'primary'
            }
            className="mt-3"
          />
        </section>

        {/* Enrolled Courses */}
        <section className="space-y-3">
          <div>
            <h3 className="text-[17px] font-semibold tracking-tight text-[#172033] dark:text-[#F8FAFC]">
              My Courses ({enrolledCourses.length})
            </h3>
            <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
              Select a course to view its assignments and manage your course group.
            </p>
          </div>

          {enrolledCourses.length === 0 ? (
            <EmptyState
              icon={BookOpen}
              title="No enrolled courses yet"
              description="Once you are enrolled in a course, it will appear here."
            />
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {enrolledCourses.map((course) => (
                <CourseCard
                  key={course.id}
                  course={course}
                  to={`/student/courses/${course.id}`}
                  role="student"
                  professorName={adminMap[course.professorId]}
                  stats={getCourseStatsForStudent(
                    course,
                    assignments,
                    currentUser.id,
                    groups
                  )}
                />
              ))}
            </div>
          )}
        </section>

        {/* Priority Coursework */}
        <section className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-[17px] font-semibold tracking-tight text-[#172033] dark:text-[#F8FAFC]">
                Priority Assignments
              </h3>
              <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
                Overdue and upcoming coursework ordered by urgency.
              </p>
            </div>
            {stats.assignments.length > 4 && (
              <Link
                to="/student/assignments"
                className="text-xs font-medium text-[#3730A3] hover:underline dark:text-[#A5B4FC]"
              >
                View all ({stats.assignments.length})
              </Link>
            )}
          </div>

          {prioritizedAssignments.length === 0 ? (
            <EmptyState
              icon={Inbox}
              title="No assignments have been assigned yet"
              description="When your professors assign coursework to you, it will appear here with deadlines and submission links."
            />
          ) : (
            <div className="grid grid-cols-1 gap-3.5">
              {prioritizedAssignments.map((assignment) => (
                <AssignmentCard
                  key={assignment.id}
                  assignment={assignment}
                  studentId={currentUser.id}
                  professorName={adminMap[assignment.createdBy]}
                  courseLabel={courseMap[assignment.courseId]?.code}
                  groups={groups}
                  onViewDetails={(item) => setSelectedAssignmentId(item.id)}
                  onRequestSubmit={(item) => setSubmitTarget(item)}
                  onOpenGroupActions={handleOpenGroupActions}
                />
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Details Modal */}
      <AssignmentDetailsModal
        assignment={selectedAssignment}
        studentId={currentUser.id}
        professorName={
          selectedAssignment ? adminMap[selectedAssignment.createdBy] : ''
        }
        courseLabel={
          selectedAssignment
            ? courseMap[selectedAssignment.courseId]?.code
            : ''
        }
        groups={groups}
        isOpen={Boolean(selectedAssignment)}
        onClose={() => setSelectedAssignmentId(null)}
        onRequestSubmit={(item) => setSubmitTarget(item)}
        onOpenGroupActions={handleOpenGroupActions}
      />

      {/* Step 2 Submission Confirmation */}
      <ConfirmDialog
        isOpen={Boolean(submitTarget)}
        onClose={() => setSubmitTarget(null)}
        onConfirm={() => {
          if (submitTarget) confirmSubmission(submitTarget.id);
        }}
        title={
          submitTarget && getSubmissionType(submitTarget) === 'group'
            ? 'Confirm Group Submission'
            : 'Confirm Assignment Submission'
        }
        message={
          submitTarget && getSubmissionType(submitTarget) === 'group'
            ? `Are you sure your group has submitted "${submitTarget.title}"? Once confirmed, every member of your group will see that you acknowledged this submission.`
            : submitTarget
              ? `Are you sure you have submitted "${submitTarget.title}"? Once confirmed, your submission status will be marked as Submitted.`
              : 'Are you sure you have submitted this assignment?'
        }
        confirmLabel="Confirm Submission"
        cancelLabel="Cancel"
        variant="primary"
      />
    </DashboardLayout>
  );
}
