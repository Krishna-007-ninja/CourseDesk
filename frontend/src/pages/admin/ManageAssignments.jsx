import { useState, useMemo } from 'react';
import { Plus, Search, ArrowUpDown, FolderPlus, SearchX } from 'lucide-react';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { Button } from '../../components/common/Button';
import { EmptyState } from '../../components/common/EmptyState';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { AssignmentTable } from '../../components/assignments/AssignmentTable';
import { AssignmentForm } from '../../components/assignments/AssignmentForm';
import { SubmissionTracker } from '../../components/assignments/SubmissionTracker';
import { useApp } from '../../context/AppContext';
import {
  getAssignmentSubmissionStats,
  getSubmissionType,
} from '../../utils/calculations';

const STATUS_FILTERS = ['All', 'Has Pending', 'Has Overdue', 'All Submitted'];

export function ManageAssignments() {
  const {
    currentUser,
    courses,
    groups,
    assignments,
    students,
    createAssignment,
    updateAssignment,
    deleteAssignment,
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [courseFilter, setCourseFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [sortOrder, setSortOrder] = useState('asc');
  const [formOpen, setFormOpen] = useState(false);
  const [editingAssignment, setEditingAssignment] = useState(null);
  const [deletingAssignment, setDeletingAssignment] = useState(null);
  const [trackingAssignmentId, setTrackingAssignmentId] = useState(null);

  const ownCourses = useMemo(
    () => courses.filter((c) => c.professorId === currentUser.id),
    [courses, currentUser.id]
  );

  const courseMap = useMemo(() => {
    const map = {};
    for (const c of ownCourses) map[c.id] = c;
    return map;
  }, [ownCourses]);

  const ownAssignments = useMemo(
    () => assignments.filter((a) => a.createdBy === currentUser.id),
    [assignments, currentUser.id]
  );

  const filteredAssignments = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return ownAssignments
      .filter((assignment) => {
        if (query && !assignment.title.toLowerCase().includes(query)) {
          return false;
        }
        if (courseFilter !== 'all' && assignment.courseId !== courseFilter) {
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
  }, [
    ownAssignments,
    searchQuery,
    courseFilter,
    typeFilter,
    statusFilter,
    sortOrder,
    groups,
  ]);

  const trackingAssignment = useMemo(
    () => ownAssignments.find((a) => a.id === trackingAssignmentId) || null,
    [ownAssignments, trackingAssignmentId]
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

  const clearFilters = () => {
    setSearchQuery('');
    setStatusFilter('All');
    setCourseFilter('all');
    setTypeFilter('all');
    setSortOrder('asc');
  };

  return (
    <DashboardLayout title="Assignments">
      <div className="space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-xl font-semibold tracking-tight text-[#172033] sm:text-2xl dark:text-[#F8FAFC]">
              Manage Assignments
            </h2>
            <p className="mt-1 text-sm text-[#64748B] dark:text-[#94A3B8]">
              Create, edit, delete, and review individual or group submissions across your courses.
            </p>
          </div>
          <Button
            variant="primary"
            onClick={handleOpenCreate}
            disabled={ownCourses.length === 0}
            className="self-start sm:self-auto"
          >
            <Plus className="h-4 w-4" />
            <span>Create Assignment</span>
          </Button>
        </div>

        {ownAssignments.length > 0 && (
          <div className="flex flex-col gap-3 rounded-xl border border-[#E5E7EB] bg-white p-3.5 dark:border-[#1E293B] dark:bg-[#0F172A]">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="relative flex-1 sm:max-w-sm">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search assignments by title..."
                  aria-label="Search assignments by title"
                  className="h-9 w-full rounded-lg border border-[#E5E7EB] bg-[#F8FAFC] pl-9 pr-3 text-sm text-[#172033] placeholder-[#94A3B8] focus:border-[#3730A3] focus:bg-white focus:outline-none dark:border-[#334155] dark:bg-[#0B1120] dark:text-[#F1F5F9] dark:placeholder-[#64748B]"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {ownCourses.length > 0 && (
                  <select
                    aria-label="Filter by course"
                    value={courseFilter}
                    onChange={(e) => setCourseFilter(e.target.value)}
                    className="h-8 rounded-lg border border-[#E5E7EB] bg-white px-2.5 text-xs font-medium text-[#172033] dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#F1F5F9]"
                  >
                    <option value="all">All Courses</option>
                    {ownCourses.map((course) => (
                      <option key={course.id} value={course.id}>
                        {course.code} — {course.name}
                      </option>
                    ))}
                  </select>
                )}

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

            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter assignments">
              {STATUS_FILTERS.map((filter) => {
                const active = statusFilter === filter;
                return (
                  <button
                    key={filter}
                    type="button"
                    onClick={() => setStatusFilter(filter)}
                    className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                      active
                        ? 'border-[#3730A3] bg-[#EEF2FF] text-[#3730A3] dark:border-[#6366F1] dark:bg-[#1E1B4B]/70 dark:text-[#A5B4FC]'
                        : 'border-[#E5E7EB] bg-white text-[#475569] hover:bg-[#F8FAFC] dark:border-[#334155] dark:bg-[#1E293B]/60 dark:text-[#CBD5E1] dark:hover:bg-[#1E293B]'
                    }`}
                  >
                    {filter}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {ownAssignments.length === 0 ? (
          <EmptyState
            icon={FolderPlus}
            title="No assignments created yet"
            description="Start by creating your first assignment and allocating it to your students."
            action={
              ownCourses.length > 0 ? (
                <Button variant="primary" size="sm" onClick={handleOpenCreate}>
                  <Plus className="h-3.5 w-3.5" />
                  <span>Create Assignment</span>
                </Button>
              ) : null
            }
          />
        ) : filteredAssignments.length === 0 ? (
          <EmptyState
            icon={SearchX}
            title="No matching assignments found"
            description="Try a different search term or reset your active filters."
            action={
              <Button variant="secondary" size="sm" onClick={clearFilters}>
                Clear filters
              </Button>
            }
          />
        ) : (
          <AssignmentTable
            assignments={filteredAssignments}
            groups={groups}
            courseMap={courseMap}
            onViewSubmissions={(item) => setTrackingAssignmentId(item.id)}
            onEdit={handleOpenEdit}
            onDelete={(item) => setDeletingAssignment(item)}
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
        courses={ownCourses}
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
