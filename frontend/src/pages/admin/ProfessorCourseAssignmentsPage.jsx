import { useState, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Plus,
  ClipboardList,
  Users,
  CheckCircle2,
  Clock,
  Search,
  ArrowUpDown,
  FolderPlus,
  SearchX,
  Layers,
} from 'lucide-react';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { StatCard } from '../../components/common/StatCard';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { ProgressBar } from '../../components/common/ProgressBar';
import { EmptyState } from '../../components/common/EmptyState';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { AssignmentTable } from '../../components/assignments/AssignmentTable';
import { AssignmentForm } from '../../components/assignments/AssignmentForm';
import { SubmissionTracker } from '../../components/assignments/SubmissionTracker';
import { CourseGroupsPanel } from '../../components/groups/CourseGroupsPanel';
import { useApp } from '../../context/AppContext';
import {
  getCourseStatsForProfessor,
  getAssignmentSubmissionStats,
  getSubmissionType,
} from '../../utils/calculations';

const STATUS_FILTERS = ['All', 'Has Pending', 'Has Overdue', 'All Submitted'];

export function ProfessorCourseAssignmentsPage() {
  const { courseId } = useParams();
  const {
    currentUser,
    users,
    students,
    courses,
    groups,
    assignments,
    createAssignment,
    updateAssignment,
    deleteAssignment,
  } = useApp();

  const [activeTab, setActiveTab] = useState('assignments');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('all');
  const [sortOrder, setSortOrder] = useState('asc');
  const [formOpen, setFormOpen] = useState(false);
  const [editingAssignment, setEditingAssignment] = useState(null);
  const [deletingAssignment, setDeletingAssignment] = useState(null);
  const [trackingAssignmentId, setTrackingAssignmentId] = useState(null);

  const course = useMemo(
    () => courses.find((c) => c.id === courseId) || null,
    [courses, courseId]
  );

  const courseStats = useMemo(() => {
    if (!course) return null;
    return getCourseStatsForProfessor(course, assignments, groups);
  }, [course, assignments, groups]);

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
          const stats = getAssignmentSubmissionStats(assignment, groups);
          if (statusFilter === 'Has Pending' && stats.pending === 0) return false;
          if (statusFilter === 'Has Overdue' && stats.overdue === 0) return false;
          if (
            statusFilter === 'All Submitted' &&
            !(stats.totalAssigned > 0 && stats.submitted === stats.totalAssigned)
          ) {
            return false;
          }
        }
        return true;
      })
      .sort((a, b) =>
        sortOrder === 'asc'
          ? a.dueDate.localeCompare(b.dueDate)
          : b.dueDate.localeCompare(a.dueDate)
      );
  }, [courseStats, searchQuery, typeFilter, statusFilter, sortOrder, groups]);

  const trackingAssignment = useMemo(
    () =>
      courseStats?.assignments.find((a) => a.id === trackingAssignmentId) || null,
    [courseStats, trackingAssignmentId]
  );

  if (!course || course.professorId !== currentUser.id) {
    return (
      <DashboardLayout title="Course Not Found">
        <EmptyState
          icon={ClipboardList}
          title="Course not available"
          description="This course does not exist or belongs to another professor."
          action={
            <Link
              to="/admin"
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
      return updateAssignment(editingAssignment.id, {
        ...values,
        courseId: course.id,
      });
    }
    return createAssignment({ ...values, courseId: course.id });
  };

  return (
    <DashboardLayout title={`${course.code} — ${course.name}`}>
      <div className="space-y-6">
        <div className="space-y-3">
          <Link
            to="/admin"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#64748B] transition-colors hover:text-[#172033] dark:text-[#94A3B8] dark:hover:text-[#F1F5F9]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Courses</span>
          </Link>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="professor">{course.code}</Badge>
                {course.semester && (
                  <span className="text-xs text-[#64748B] dark:text-[#94A3B8]">
                    {course.semester}
                  </span>
                )}
              </div>
              <h2 className="mt-2 text-xl font-semibold tracking-tight text-[#172033] sm:text-2xl dark:text-[#F8FAFC]">
                {course.name}
              </h2>
              <p className="mt-1 max-w-2xl text-sm text-[#64748B] dark:text-[#94A3B8]">
                {course.description}
              </p>
            </div>
            <Button
              variant="primary"
              onClick={handleOpenCreate}
              className="self-start sm:self-auto"
            >
              <Plus className="h-4 w-4" />
              <span>Create Assignment</span>
            </Button>
          </div>
        </div>

        {/* Summary Stats */}
        <section className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          <StatCard
            label="Assignments"
            value={courseStats.assignmentCount}
            hint={`${courseStats.individualCount} individual · ${courseStats.groupAssignmentCount} group`}
            icon={ClipboardList}
            tone="primary"
          />
          <StatCard
            label="Enrolled Students"
            value={courseStats.studentCount}
            hint={`${courseStats.groupCount} group${courseStats.groupCount === 1 ? '' : 's'} formed`}
            icon={Users}
            tone="neutral"
          />
          <StatCard
            label="Submitted"
            value={courseStats.totalSubmissions}
            hint={`of ${courseStats.totalExpected} expected`}
            icon={CheckCircle2}
            tone="success"
          />
          <StatCard
            label="Pending"
            value={courseStats.pendingSubmissions}
            icon={Clock}
            tone="warning"
          />
        </section>

        {/* Course Completion Progress */}
        <section className="rounded-xl border border-[#E5E7EB] bg-white p-4 dark:border-[#1E293B] dark:bg-[#0F172A]">
          <ProgressBar
            value={courseStats.totalSubmissions}
            max={courseStats.totalExpected}
            size="md"
            label={`Course Completion (${courseStats.totalSubmissions} of ${courseStats.totalExpected} submissions received)`}
            sublabel={`${courseStats.completionRate}%`}
            tone={
              courseStats.totalExpected > 0 &&
              courseStats.totalSubmissions === courseStats.totalExpected
                ? 'success'
                : 'primary'
            }
          />
        </section>

        {/* Tabs */}
        <div
          role="tablist"
          aria-label="Course management sections"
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
            <ClipboardList className="h-3.5 w-3.5" />
            <span>Assignments ({courseStats.assignmentCount})</span>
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
            <Layers className="h-3.5 w-3.5" />
            <span>Student Groups ({courseStats.groupCount})</span>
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
                icon={FolderPlus}
                title="No assignments in this course yet"
                description="Create an individual or group assignment to begin tracking submissions."
                action={
                  <Button variant="primary" size="sm" onClick={handleOpenCreate}>
                    <Plus className="h-3.5 w-3.5" />
                    <span>Create Assignment</span>
                  </Button>
                }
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
              <AssignmentTable
                assignments={filteredAssignments}
                groups={groups}
                onViewSubmissions={(item) => setTrackingAssignmentId(item.id)}
                onEdit={handleOpenEdit}
                onDelete={(item) => setDeletingAssignment(item)}
              />
            )}
          </div>
        ) : (
          <CourseGroupsPanel
            course={course}
            groups={groups}
            users={users}
            currentUser={currentUser}
          />
        )}
      </div>

      <AssignmentForm
        isOpen={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditingAssignment(null);
        }}
        onSubmit={handleFormSubmit}
        students={students}
        courses={[course]}
        lockedCourseId={course.id}
        initialAssignment={editingAssignment}
      />

      <SubmissionTracker
        assignment={trackingAssignment}
        students={students}
        groups={groups}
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
