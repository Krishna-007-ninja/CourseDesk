import { useState, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Search,
  ArrowUpDown,
  Users,
  Inbox,
  SearchX,
} from 'lucide-react';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { StatCard } from '../../components/common/StatCard';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { ProgressBar } from '../../components/common/ProgressBar';
import { EmptyState } from '../../components/common/EmptyState';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { AssignmentCard } from '../../components/assignments/AssignmentCard';
import { AssignmentDetailsModal } from '../../components/assignments/AssignmentDetailsModal';
import { CourseGroupsPanel } from '../../components/groups/CourseGroupsPanel';
import { useApp } from '../../context/AppContext';
import {
  getCourseStatsForStudent,
  getStudentAssignmentStatus,
  getSubmissionType,
} from '../../utils/calculations';

const STATUS_FILTERS = ['All', 'Pending', 'Submitted', 'Overdue'];

export function CourseAssignmentsPage() {
  const { courseId } = useParams();
  const {
    currentUser,
    users,
    admins,
    courses,
    groups,
    assignments,
    createGroup,
    joinGroup,
    leaveGroup,
    confirmSubmission,
  } = useApp();

  const [activeTab, setActiveTab] = useState('assignments');
  const [openGroupCreate, setOpenGroupCreate] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('all');
  const [sortOrder, setSortOrder] = useState('asc');
  const [selectedAssignmentId, setSelectedAssignmentId] = useState(null);
  const [submitTarget, setSubmitTarget] = useState(null);

  const course = useMemo(
    () => courses.find((c) => c.id === courseId) || null,
    [courses, courseId]
  );

  const professor = useMemo(
    () => (course ? admins.find((a) => a.id === course.professorId) : null),
    [admins, course]
  );

  const courseStats = useMemo(() => {
    if (!course) return null;
    return getCourseStatsForStudent(course, assignments, currentUser.id, groups);
  }, [course, assignments, currentUser.id, groups]);

  const filteredAssignments = useMemo(() => {
    if (!courseStats) return [];
    const query = searchQuery.trim().toLowerCase();
    return courseStats.assignments
      .filter((assignment) => {
        if (query && !assignment.title.toLowerCase().includes(query)) {
          return false;
        }
        if (
          typeFilter !== 'all' &&
          getSubmissionType(assignment) !== typeFilter
        ) {
          return false;
        }
        if (statusFilter !== 'All') {
          const status = getStudentAssignmentStatus(
            assignment,
            currentUser.id,
            groups
          );
          if (status !== statusFilter) return false;
        }
        return true;
      })
      .sort((a, b) =>
        sortOrder === 'asc'
          ? a.dueDate.localeCompare(b.dueDate)
          : b.dueDate.localeCompare(a.dueDate)
      );
  }, [
    courseStats,
    searchQuery,
    typeFilter,
    statusFilter,
    sortOrder,
    currentUser.id,
    groups,
  ]);

  const selectedAssignment = useMemo(
    () => assignments.find((a) => a.id === selectedAssignmentId) || null,
    [assignments, selectedAssignmentId]
  );

  if (!course || !course.enrolledStudentIds.includes(currentUser.id)) {
    return (
      <DashboardLayout title="Course Not Found">
        <EmptyState
          icon={BookOpen}
          title="Course not available"
          description="This course does not exist or you are not enrolled in it."
          action={
            <Link
              to="/student"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#3730A3] px-3.5 text-sm font-medium text-white hover:bg-[#312E81]"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back to Overview</span>
            </Link>
          }
        />
      </DashboardLayout>
    );
  }

  const handleOpenGroupActions = (_assignment, action) => {
    setActiveTab('groups');
    if (action === 'create') {
      setOpenGroupCreate(true);
    }
  };

  const courseLabel = `${course.code}`;

  return (
    <DashboardLayout title={`${course.code} — ${course.name}`}>
      <div className="space-y-6">
        {/* Back link & Course Header */}
        <div className="space-y-3">
          <Link
            to="/student"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#64748B] transition-colors hover:text-[#172033] dark:text-[#94A3B8] dark:hover:text-[#F1F5F9]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Courses</span>
          </Link>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="professor">{course.code}</Badge>
                {course.semester && (
                  <span className="text-xs text-[#64748B] dark:text-[#94A3B8]">
                    {course.semester}
                  </span>
                )}
                {courseStats.group && (
                  <Badge variant="group">Group: {courseStats.group.name}</Badge>
                )}
              </div>
              <h2 className="mt-2 text-xl font-semibold tracking-tight text-[#172033] sm:text-2xl dark:text-[#F8FAFC]">
                {course.name}
              </h2>
              <p className="mt-1 max-w-2xl text-sm text-[#64748B] dark:text-[#94A3B8]">
                {course.description}
                {professor ? ` · Taught by ${professor.name}` : ''}
              </p>
            </div>
          </div>
        </div>

        {/* Summary Stats */}
        <section className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          <StatCard
            label="Total Assignments"
            value={courseStats.total}
            icon={BookOpen}
            tone="primary"
          />
          <StatCard
            label="Submitted"
            value={courseStats.submitted}
            icon={CheckCircle2}
            tone="success"
          />
          <StatCard
            label="Pending"
            value={courseStats.pending}
            icon={Clock}
            tone="warning"
          />
          <StatCard
            label="Overdue"
            value={courseStats.overdue}
            icon={AlertTriangle}
            tone="danger"
          />
        </section>

        {/* Course Progress */}
        <section className="rounded-xl border border-[#E5E7EB] bg-white p-4 dark:border-[#1E293B] dark:bg-[#0F172A]">
          <ProgressBar
            value={courseStats.submitted}
            max={courseStats.total}
            size="md"
            label={`Course Completion (${courseStats.submitted} of ${courseStats.total} submitted)`}
            sublabel={`${courseStats.completionRate}%`}
            tone={
              courseStats.total > 0 && courseStats.submitted === courseStats.total
                ? 'success'
                : 'primary'
            }
          />
        </section>

        {/* Tabs: Assignments | Groups */}
        <div
          role="tablist"
          aria-label="Course sections"
          className="inline-flex rounded-lg border border-[#E5E7EB] bg-white p-1 dark:border-[#1E293B] dark:bg-[#0F172A]"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'assignments'}
            onClick={() => setActiveTab('assignments')}
            className={`inline-flex items-center gap-2 rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              activeTab === 'assignments'
                ? 'bg-[#EEF2FF] text-[#3730A3] dark:bg-[#1E1B4B] dark:text-[#A5B4FC]'
                : 'text-[#64748B] hover:text-[#172033] dark:text-[#94A3B8] dark:hover:text-[#F1F5F9]'
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" />
            <span>Assignments ({courseStats.total})</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'groups'}
            onClick={() => setActiveTab('groups')}
            className={`inline-flex items-center gap-2 rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              activeTab === 'groups'
                ? 'bg-[#EEF2FF] text-[#3730A3] dark:bg-[#1E1B4B] dark:text-[#A5B4FC]'
                : 'text-[#64748B] hover:text-[#172033] dark:text-[#94A3B8] dark:hover:text-[#F1F5F9]'
            }`}
          >
            <Users className="h-3.5 w-3.5" />
            <span>
              Groups ({groups.filter((g) => g.courseId === course.id).length})
            </span>
          </button>
        </div>

        {activeTab === 'assignments' ? (
          <div className="space-y-4">
            {courseStats.assignments.length > 0 && (
              <div className="flex flex-col gap-3 rounded-xl border border-[#E5E7EB] bg-white p-3.5 dark:border-[#1E293B] dark:bg-[#0F172A]">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="relative flex-1 sm:max-w-sm">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search course assignments..."
                      className="h-9 w-full rounded-lg border border-[#E5E7EB] bg-[#F8FAFC] pl-9 pr-3 text-sm text-[#172033] placeholder-[#94A3B8] focus:border-[#3730A3] focus:bg-white focus:outline-none dark:border-[#334155] dark:bg-[#0B1120] dark:text-[#F1F5F9]"
                    />
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      aria-label="Filter by submission type"
                      value={typeFilter}
                      onChange={(e) => setTypeFilter(e.target.value)}
                      className="h-8 rounded-lg border border-[#E5E7EB] bg-white px-2.5 text-xs font-medium text-[#172033] dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#F1F5F9]"
                    >
                      <option value="all">All Types</option>
                      <option value="individual">Individual</option>
                      <option value="group">Group</option>
                    </select>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() =>
                        setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'))
                      }
                    >
                      <ArrowUpDown className="h-3.5 w-3.5" />
                      <span>
                        {sortOrder === 'asc' ? 'Soonest first' : 'Latest first'}
                      </span>
                    </Button>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {STATUS_FILTERS.map((filter) => (
                    <button
                      key={filter}
                      type="button"
                      onClick={() => setStatusFilter(filter)}
                      className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                        statusFilter === filter
                          ? 'border-[#3730A3] bg-[#EEF2FF] text-[#3730A3] dark:border-[#6366F1] dark:bg-[#1E1B4B]/70 dark:text-[#A5B4FC]'
                          : 'border-[#E5E7EB] bg-white text-[#475569] hover:bg-[#F8FAFC] dark:border-[#334155] dark:bg-[#1E293B]/60 dark:text-[#CBD5E1]'
                      }`}
                    >
                      {filter}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {courseStats.assignments.length === 0 ? (
              <EmptyState
                icon={Inbox}
                title="No assignments posted yet"
                description="Your professor has not published any assignments for this course yet."
              />
            ) : filteredAssignments.length === 0 ? (
              <EmptyState
                icon={SearchX}
                title="No matching assignments found"
                description="Try clearing your search or status filter."
                action={
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      setSearchQuery('');
                      setStatusFilter('All');
                      setTypeFilter('all');
                    }}
                  >
                    Clear filters
                  </Button>
                }
              />
            ) : (
              <div className="grid grid-cols-1 gap-3.5">
                {filteredAssignments.map((assignment) => (
                  <AssignmentCard
                    key={assignment.id}
                    assignment={assignment}
                    studentId={currentUser.id}
                    professorName={professor?.name}
                    courseLabel={courseLabel}
                    groups={groups}
                    onViewDetails={(item) => setSelectedAssignmentId(item.id)}
                    onRequestSubmit={(item) => setSubmitTarget(item)}
                    onOpenGroupActions={handleOpenGroupActions}
                  />
                ))}
              </div>
            )}
          </div>
        ) : (
          <CourseGroupsPanel
            key={openGroupCreate ? 'create-open' : 'groups'}
            course={course}
            groups={groups}
            users={users}
            currentUser={currentUser}
            onCreateGroup={createGroup}
            onJoinGroup={joinGroup}
            onLeaveGroup={leaveGroup}
            initialCreateOpen={openGroupCreate}
            onCreateModalClose={() => setOpenGroupCreate(false)}
          />
        )}
      </div>

      <AssignmentDetailsModal
        assignment={selectedAssignment}
        studentId={currentUser.id}
        professorName={professor?.name}
        courseLabel={courseLabel}
        groups={groups}
        isOpen={Boolean(selectedAssignment)}
        onClose={() => setSelectedAssignmentId(null)}
        onRequestSubmit={(item) => setSubmitTarget(item)}
        onOpenGroupActions={handleOpenGroupActions}
      />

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
