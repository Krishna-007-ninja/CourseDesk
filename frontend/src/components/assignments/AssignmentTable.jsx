import { Eye, Pencil, Trash2, Users, Calendar } from 'lucide-react';
import { ProgressBar } from '../common/ProgressBar';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';
import { formatDeadline, formatDate, isPastDate } from '../../utils/dateUtils';
import {
  getAssignmentSubmissionStats,
  getSubmissionType,
} from '../../utils/calculations';

export function AssignmentTable({
  assignments,
  groups = [],
  courseMap = {},
  onViewSubmissions,
  onEdit,
  onDelete,
}) {
  return (
    <>
      {/* Desktop / Tablet Table */}
      <div className="hidden overflow-x-auto rounded-xl border border-[#E5E7EB] bg-white md:block dark:border-[#1E293B] dark:bg-[#0F172A]">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="border-b border-[#E5E7EB] bg-[#F8FAFC] text-xs font-medium text-[#64748B] dark:border-[#1E293B] dark:bg-[#0B1120] dark:text-[#94A3B8]">
            <tr>
              <th className="px-4 py-3">Assignment Title</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Deadline</th>
              <th className="px-4 py-3">Assigned</th>
              <th className="w-48 px-4 py-3">Submission Progress</th>
              <th className="px-4 py-3">Created</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E7EB] dark:divide-[#1E293B]">
            {assignments.map((assignment) => {
              const type = getSubmissionType(assignment);
              const isGroup = type === 'group';
              const stats = getAssignmentSubmissionStats(assignment, groups);
              const pastDueIncomplete =
                isPastDate(assignment.dueDate) && stats.notSubmitted > 0;
              const course = courseMap[assignment.courseId];

              return (
                <tr
                  key={assignment.id}
                  className="transition-colors hover:bg-[#F8FAFC]/80 dark:hover:bg-[#1E293B]/40"
                >
                  <td className="max-w-xs px-4 py-3.5">
                    <button
                      type="button"
                      onClick={() => onViewSubmissions(assignment)}
                      className="text-left text-sm font-medium text-[#172033] hover:text-[#3730A3] dark:text-[#F8FAFC] dark:hover:text-[#A5B4FC] cursor-pointer"
                    >
                      {assignment.title}
                    </button>
                    <p className="mt-0.5 line-clamp-1 text-xs text-[#64748B] dark:text-[#94A3B8]">
                      {course ? `${course.code} · ` : ''}
                      {assignment.description}
                    </p>
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <Badge variant={isGroup ? 'group' : 'individual'}>
                      {isGroup ? 'Group' : 'Individual'}
                    </Badge>
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <span
                      className={`text-xs font-medium tabular-nums ${
                        pastDueIncomplete
                          ? 'text-[#DC2626] dark:text-[#F87171]'
                          : 'text-[#334155] dark:text-[#CBD5E1]'
                      }`}
                    >
                      {formatDeadline(assignment.dueDate)}
                    </span>
                    {pastDueIncomplete && (
                      <span className="block text-[11px] text-[#DC2626] dark:text-[#F87171]">
                        {stats.overdue} {stats.overdue === 1 ? (isGroup ? 'group' : 'student') : stats.unitLabel} overdue
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <span className="inline-flex items-center gap-1.5 text-xs tabular-nums text-[#475569] dark:text-[#CBD5E1]">
                      <Users className="h-3.5 w-3.5 text-[#94A3B8]" />
                      {stats.totalAssigned} {stats.unitLabel}
                    </span>
                  </td>
                  <td className="px-4 py-3.5">
                    <ProgressBar
                      value={stats.submitted}
                      max={stats.totalAssigned}
                      size="sm"
                      sublabel={`${stats.submitted}/${stats.totalAssigned} (${stats.completionRate}%)`}
                    />
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap text-xs tabular-nums text-[#64748B] dark:text-[#94A3B8]">
                    {formatDate(assignment.createdAt?.slice(0, 10))}
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => onViewSubmissions(assignment)}
                        title="View submission details"
                        aria-label={`View submissions for ${assignment.title}`}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => onEdit(assignment)}
                        title="Edit assignment"
                        aria-label={`Edit ${assignment.title}`}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => onDelete(assignment)}
                        title="Delete assignment"
                        aria-label={`Delete ${assignment.title}`}
                        className="hover:bg-[#FEF2F2] hover:text-[#DC2626] dark:hover:bg-[#450A0A]/50 dark:hover:text-[#F87171]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile Cards */}
      <div className="space-y-3 md:hidden">
        {assignments.map((assignment) => {
          const type = getSubmissionType(assignment);
          const isGroup = type === 'group';
          const stats = getAssignmentSubmissionStats(assignment, groups);
          const pastDueIncomplete =
            isPastDate(assignment.dueDate) && stats.notSubmitted > 0;
          const course = courseMap[assignment.courseId];

          return (
            <article
              key={assignment.id}
              className="rounded-xl border border-[#E5E7EB] bg-white p-4 dark:border-[#1E293B] dark:bg-[#0F172A]"
            >
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-sm font-semibold text-[#172033] dark:text-[#F8FAFC]">
                  {assignment.title}
                </h3>
                <Badge variant={isGroup ? 'group' : 'individual'}>
                  {isGroup ? 'Group' : 'Individual'}
                </Badge>
                {course && <Badge variant="neutral">{course.code}</Badge>}
              </div>
              <p className="mt-1 line-clamp-2 text-xs text-[#64748B] dark:text-[#94A3B8]">
                {assignment.description}
              </p>

              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#64748B] dark:text-[#94A3B8]">
                <span
                  className={`inline-flex items-center gap-1 ${
                    pastDueIncomplete ? 'font-medium text-[#DC2626] dark:text-[#F87171]' : ''
                  }`}
                >
                  <Calendar className="h-3.5 w-3.5" />
                  Due {formatDeadline(assignment.dueDate)}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Users className="h-3.5 w-3.5" />
                  {stats.totalAssigned} {stats.unitLabel}
                </span>
              </div>

              <div className="mt-3">
                <ProgressBar
                  value={stats.submitted}
                  max={stats.totalAssigned}
                  size="sm"
                  label="Submissions"
                  sublabel={`${stats.submitted}/${stats.totalAssigned} (${stats.completionRate}%)`}
                />
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#F1F5F9] pt-3 dark:border-[#1E293B]">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => onViewSubmissions(assignment)}
                >
                  <Eye className="h-3.5 w-3.5" />
                  <span>Submissions</span>
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => onEdit(assignment)}
                >
                  <Pencil className="h-3.5 w-3.5" />
                  <span>Edit</span>
                </Button>
                <Button
                  variant="dangerOutline"
                  size="sm"
                  onClick={() => onDelete(assignment)}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Delete</span>
                </Button>
              </div>
            </article>
          );
        })}
      </div>
    </>
  );
}
