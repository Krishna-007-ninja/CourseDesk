import { useState, useMemo } from 'react';
import { Search, Users, Eye } from 'lucide-react';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { Avatar } from '../../components/common/Avatar';
import { Badge } from '../../components/common/Badge';
import { ProgressBar } from '../../components/common/ProgressBar';
import { EmptyState } from '../../components/common/EmptyState';
import { Modal } from '../../components/common/Modal';
import { Button } from '../../components/common/Button';
import { useApp } from '../../context/AppContext';
import {
  getStudentStats,
  getStudentAssignmentStatus,
  getStudentSubmissionRecord,
  getSubmissionType,
} from '../../utils/calculations';
import { formatDeadline, formatDateTime } from '../../utils/dateUtils';

export function Students() {
  const { currentUser, courses, groups, assignments, students } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStudent, setSelectedStudent] = useState(null);

  // Admin only sees metrics scoped to their own assignments
  const ownAssignments = useMemo(
    () => assignments.filter((a) => a.createdBy === currentUser.id),
    [assignments, currentUser.id]
  );

  const ownCourses = useMemo(
    () => courses.filter((c) => c.professorId === currentUser.id),
    [courses, currentUser.id]
  );

  const studentRows = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return students
      .filter((student) => {
        if (!query) return true;
        return (
          student.name.toLowerCase().includes(query) ||
          student.email.toLowerCase().includes(query)
        );
      })
      .map((student) => ({
        student,
        stats: getStudentStats(ownAssignments, student.id, groups, ownCourses),
      }));
  }, [students, ownAssignments, groups, ownCourses, searchQuery]);

  const selectedStudentStats = useMemo(() => {
    if (!selectedStudent) return null;
    return getStudentStats(ownAssignments, selectedStudent.id, groups, ownCourses);
  }, [selectedStudent, ownAssignments, groups, ownCourses]);

  return (
    <DashboardLayout title="Students">
      <div className="space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-xl font-semibold tracking-tight text-[#172033] sm:text-2xl dark:text-[#F8FAFC]">
              Students
            </h2>
            <p className="mt-1 text-sm text-[#64748B] dark:text-[#94A3B8]">
              Monitor individual completion across assignments you created ({ownAssignments.length} total).
            </p>
          </div>
          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by name or email..."
              aria-label="Search students by name or email"
              className="h-9 w-full rounded-lg border border-[#E5E7EB] bg-white pl-9 pr-3 text-sm text-[#172033] placeholder-[#94A3B8] focus:border-[#3730A3] focus:outline-none dark:border-[#334155] dark:bg-[#0F172A] dark:text-[#F1F5F9] dark:placeholder-[#64748B]"
            />
          </div>
        </div>

        {studentRows.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No students found"
            description="No student accounts matched your search query."
            action={
              searchQuery && (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setSearchQuery('')}
                >
                  Clear search
                </Button>
              )
            }
          />
        ) : (
          <>
            {/* Desktop table */}
            <div className="hidden overflow-x-auto rounded-xl border border-[#E5E7EB] bg-white md:block dark:border-[#1E293B] dark:bg-[#0F172A]">
              <table className="w-full min-w-[680px] text-left text-sm">
                <thead className="border-b border-[#E5E7EB] bg-[#F8FAFC] text-xs font-medium text-[#64748B] dark:border-[#1E293B] dark:bg-[#0B1120] dark:text-[#94A3B8]">
                  <tr>
                    <th className="px-4 py-3">Student</th>
                    <th className="px-4 py-3">Assigned</th>
                    <th className="px-4 py-3">Submitted</th>
                    <th className="px-4 py-3">Pending</th>
                    <th className="px-4 py-3">Overdue</th>
                    <th className="w-44 px-4 py-3">Completion</th>
                    <th className="px-4 py-3 text-right">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E7EB] dark:divide-[#1E293B]">
                  {studentRows.map(({ student, stats }) => (
                    <tr
                      key={student.id}
                      className="transition-colors hover:bg-[#F8FAFC]/80 dark:hover:bg-[#1E293B]/40"
                    >
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-3">
                          <Avatar name={student.name} role="student" size="md" />
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-[#172033] dark:text-[#F8FAFC]">
                              {student.name}
                            </p>
                            <p className="truncate text-xs text-[#64748B] dark:text-[#94A3B8]">
                              {student.email}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-xs font-medium tabular-nums text-[#334155] dark:text-[#CBD5E1]">
                        {stats.total}
                      </td>
                      <td className="px-4 py-3.5 text-xs font-medium tabular-nums text-[#15803D] dark:text-[#4ADE80]">
                        {stats.submitted}
                      </td>
                      <td className="px-4 py-3.5 text-xs font-medium tabular-nums text-[#B45309] dark:text-[#FBBF24]">
                        {stats.pending}
                      </td>
                      <td className="px-4 py-3.5 text-xs font-medium tabular-nums text-[#B91C1C] dark:text-[#F87171]">
                        {stats.overdue}
                      </td>
                      <td className="px-4 py-3.5">
                        <ProgressBar
                          value={stats.submitted}
                          max={stats.total}
                          size="sm"
                          sublabel={`${stats.completionRate}%`}
                        />
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setSelectedStudent(student)}
                        >
                          <Eye className="h-3.5 w-3.5" />
                          <span>View</span>
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="space-y-3 md:hidden">
              {studentRows.map(({ student, stats }) => (
                <div
                  key={student.id}
                  className="rounded-xl border border-[#E5E7EB] bg-white p-4 dark:border-[#1E293B] dark:bg-[#0F172A]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-3">
                      <Avatar name={student.name} role="student" size="md" />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-[#172033] dark:text-[#F8FAFC]">
                          {student.name}
                        </p>
                        <p className="truncate text-xs text-[#64748B] dark:text-[#94A3B8]">
                          {student.email}
                        </p>
                      </div>
                    </div>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => setSelectedStudent(student)}
                    >
                      View
                    </Button>
                  </div>

                  <div className="mt-3 grid grid-cols-4 gap-2 text-center text-xs">
                    <div className="rounded-md bg-[#F8FAFC] py-1.5 dark:bg-[#0B1120]">
                      <p className="font-semibold tabular-nums">{stats.total}</p>
                      <p className="text-[10px] text-[#64748B]">Assigned</p>
                    </div>
                    <div className="rounded-md bg-[#F0FDF4] py-1.5 text-[#15803D] dark:bg-[#052E16]/40 dark:text-[#4ADE80]">
                      <p className="font-semibold tabular-nums">{stats.submitted}</p>
                      <p className="text-[10px]">Submitted</p>
                    </div>
                    <div className="rounded-md bg-[#FFFBEB] py-1.5 text-[#B45309] dark:bg-[#451A03]/40 dark:text-[#FBBF24]">
                      <p className="font-semibold tabular-nums">{stats.pending}</p>
                      <p className="text-[10px]">Pending</p>
                    </div>
                    <div className="rounded-md bg-[#FEF2F2] py-1.5 text-[#B91C1C] dark:bg-[#450A0A]/40 dark:text-[#F87171]">
                      <p className="font-semibold tabular-nums">{stats.overdue}</p>
                      <p className="text-[10px]">Overdue</p>
                    </div>
                  </div>

                  <ProgressBar
                    value={stats.submitted}
                    max={stats.total}
                    size="sm"
                    sublabel={`${stats.completionRate}% complete`}
                    className="mt-3"
                  />
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Student Detail Modal */}
      <Modal
        isOpen={Boolean(selectedStudent)}
        onClose={() => setSelectedStudent(null)}
        title={selectedStudent?.name || 'Student Details'}
        description={selectedStudent?.email}
        size="lg"
        footer={
          <Button variant="secondary" size="sm" onClick={() => setSelectedStudent(null)}>
            Close
          </Button>
        }
      >
        {selectedStudent && selectedStudentStats && (
          <div className="space-y-4">
            <div className="rounded-lg border border-[#E5E7EB] bg-[#F8FAFC] p-3.5 dark:border-[#1E293B] dark:bg-[#0B1120]">
              <ProgressBar
                value={selectedStudentStats.submitted}
                max={selectedStudentStats.total}
                label={`${selectedStudentStats.submitted} of ${selectedStudentStats.total} assignments submitted`}
                sublabel={`${selectedStudentStats.completionRate}%`}
                size="md"
              />
            </div>

            {selectedStudentStats.assignments.length === 0 ? (
              <p className="py-6 text-center text-sm text-[#64748B] dark:text-[#94A3B8]">
                No assignments from your account are currently allocated to this student.
              </p>
            ) : (
              <div className="divide-y divide-[#E5E7EB] overflow-hidden rounded-lg border border-[#E5E7EB] dark:divide-[#1E293B] dark:border-[#1E293B]">
                {selectedStudentStats.assignments.map((assignment) => {
                  const status = getStudentAssignmentStatus(
                    assignment,
                    selectedStudent.id,
                    groups
                  );
                  const record = getStudentSubmissionRecord(
                    assignment,
                    selectedStudent.id,
                    groups
                  );
                  const isGroup = getSubmissionType(assignment) === 'group';
                  return (
                    <div
                      key={assignment.id}
                      className="flex flex-col gap-2 bg-white px-4 py-3 sm:flex-row sm:items-center sm:justify-between dark:bg-[#0F172A]"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="truncate text-sm font-medium text-[#172033] dark:text-[#F8FAFC]">
                            {assignment.title}
                          </p>
                          <Badge variant={isGroup ? 'group' : 'individual'}>
                            {isGroup ? 'Group' : 'Individual'}
                          </Badge>
                        </div>
                        <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
                          Due {formatDeadline(assignment.dueDate)}
                          {status === 'Submitted' && record?.submittedAt && (
                            <>
                              {' '}
                              &middot;{' '}
                              {isGroup
                                ? `Acknowledged by ${record.acknowledgedByName || 'Leader'} on ${formatDateTime(record.submittedAt)}`
                                : `Submitted ${formatDateTime(record.submittedAt)}`}
                            </>
                          )}
                        </p>
                      </div>
                      <Badge variant={status} showDot>
                        {status}
                      </Badge>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </Modal>
    </DashboardLayout>
  );
}
