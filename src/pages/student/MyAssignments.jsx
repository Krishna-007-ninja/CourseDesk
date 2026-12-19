import { useState, useMemo } from 'react';
import { Search, ArrowUpDown, Inbox, SearchX } from 'lucide-react';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { EmptyState } from '../../components/common/EmptyState';
import { Button } from '../../components/common/Button';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { AssignmentCard } from '../../components/assignments/AssignmentCard';
import { AssignmentDetailsModal } from '../../components/assignments/AssignmentDetailsModal';
import { useApp } from '../../context/AppContext';
import { getStudentAssignmentStatus } from '../../utils/calculations';

const STATUS_FILTERS = ['All', 'Pending', 'Submitted', 'Overdue'];

export function MyAssignments() {
  const { currentUser, assignments, admins, confirmSubmission } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortOrder, setSortOrder] = useState('asc');
  const [selectedAssignmentId, setSelectedAssignmentId] = useState(null);
  const [submitTarget, setSubmitTarget] = useState(null);

  const adminMap = useMemo(() => {
    const map = {};
    for (const admin of admins) {
      map[admin.id] = admin.name;
    }
    return map;
  }, [admins]);

  const studentAssignments = useMemo(
    () =>
      assignments.filter((a) => a.assignedStudentIds.includes(currentUser.id)),
    [assignments, currentUser.id]
  );

  const statusCounts = useMemo(() => {
    const counts = { All: studentAssignments.length, Pending: 0, Submitted: 0, Overdue: 0 };
    for (const assignment of studentAssignments) {
      const status = getStudentAssignmentStatus(assignment, currentUser.id);
      counts[status] += 1;
    }
    return counts;
  }, [studentAssignments, currentUser.id]);

  const filteredAssignments = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return studentAssignments
      .filter((assignment) => {
        if (query && !assignment.title.toLowerCase().includes(query)) {
          return false;
        }
        if (statusFilter !== 'All') {
          const status = getStudentAssignmentStatus(assignment, currentUser.id);
          if (status !== statusFilter) return false;
        }
        return true;
      })
      .sort((a, b) =>
        sortOrder === 'asc'
          ? a.dueDate.localeCompare(b.dueDate)
          : b.dueDate.localeCompare(a.dueDate)
      );
  }, [studentAssignments, searchQuery, statusFilter, sortOrder, currentUser.id]);

  const selectedAssignment = useMemo(
    () => assignments.find((a) => a.id === selectedAssignmentId) || null,
    [assignments, selectedAssignmentId]
  );

  const clearFilters = () => {
    setSearchQuery('');
    setStatusFilter('All');
    setSortOrder('asc');
  };

  return (
    <DashboardLayout title="My Assignments">
      <div className="space-y-5">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-[#172033] sm:text-2xl dark:text-[#F8FAFC]">
            My Assignments
          </h2>
          <p className="mt-1 text-sm text-[#64748B] dark:text-[#94A3B8]">
            Review instructions, open Google Drive folders, and confirm your submissions.
          </p>
        </div>

        {/* Search, Filter & Sort Toolbar */}
        {studentAssignments.length > 0 && (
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

              <Button
                variant="secondary"
                size="sm"
                onClick={() =>
                  setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'))
                }
                aria-label="Toggle sort order by due date"
              >
                <ArrowUpDown className="h-3.5 w-3.5" />
                <span>
                  Due date: {sortOrder === 'asc' ? 'Soonest first' : 'Latest first'}
                </span>
              </Button>
            </div>

            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter by status">
              {STATUS_FILTERS.map((filter) => {
                const active = statusFilter === filter;
                return (
                  <button
                    key={filter}
                    type="button"
                    onClick={() => setStatusFilter(filter)}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                      active
                        ? 'border-[#3730A3] bg-[#EEF2FF] text-[#3730A3] dark:border-[#6366F1] dark:bg-[#1E1B4B]/70 dark:text-[#A5B4FC]'
                        : 'border-[#E5E7EB] bg-white text-[#475569] hover:bg-[#F8FAFC] dark:border-[#334155] dark:bg-[#1E293B]/60 dark:text-[#CBD5E1] dark:hover:bg-[#1E293B]'
                    }`}
                  >
                    <span>{filter}</span>
                    <span className="tabular-nums opacity-75">
                      {statusCounts[filter]}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* List */}
        {studentAssignments.length === 0 ? (
          <EmptyState
            icon={Inbox}
            title="No assignments have been assigned yet"
            description="Your assigned coursework will appear here once a professor distributes an assignment to you."
          />
        ) : filteredAssignments.length === 0 ? (
          <EmptyState
            icon={SearchX}
            title="No matching assignments found"
            description="Try adjusting your search query or switching the status filter."
            action={
              <Button variant="secondary" size="sm" onClick={clearFilters}>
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
                professorName={adminMap[assignment.createdBy]}
                onViewDetails={(item) => setSelectedAssignmentId(item.id)}
                onRequestSubmit={(item) => setSubmitTarget(item)}
              />
            ))}
          </div>
        )}
      </div>

      <AssignmentDetailsModal
        assignment={selectedAssignment}
        studentId={currentUser.id}
        professorName={
          selectedAssignment ? adminMap[selectedAssignment.createdBy] : ''
        }
        isOpen={Boolean(selectedAssignment)}
        onClose={() => setSelectedAssignmentId(null)}
        onRequestSubmit={(item) => setSubmitTarget(item)}
      />

      <ConfirmDialog
        isOpen={Boolean(submitTarget)}
        onClose={() => setSubmitTarget(null)}
        onConfirm={() => {
          if (submitTarget) confirmSubmission(submitTarget.id);
        }}
        title="Confirm Assignment Submission"
        message={
          submitTarget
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
