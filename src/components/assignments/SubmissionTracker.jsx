import { Calendar, ExternalLink } from 'lucide-react';
import { Modal } from '../common/Modal';
import { Badge } from '../common/Badge';
import { ProgressBar } from '../common/ProgressBar';
import { Avatar } from '../common/Avatar';
import { Button } from '../common/Button';
import { formatDate, formatDateTime } from '../../utils/dateUtils';
import {
  getAssignmentSubmissionStats,
  getStudentAssignmentStatus,
} from '../../utils/calculations';

export function SubmissionTracker({ assignment, students, isOpen, onClose }) {
  if (!assignment) return null;

  const stats = getAssignmentSubmissionStats(assignment);
  const assignedStudents = assignment.assignedStudentIds
    .map((id) => students.find((s) => s.id === id))
    .filter(Boolean);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Submission Tracking"
      description={assignment.title}
      size="lg"
      footer={
        <div className="flex w-full flex-wrap items-center justify-between gap-2">
          <a
            href={assignment.driveLink}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-white px-3 text-xs font-medium text-[#172033] hover:bg-[#F8FAFC] dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#F1F5F9]"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span>Open Drive Folder</span>
          </a>
          <Button variant="secondary" size="sm" onClick={onClose}>
            Close
          </Button>
        </div>
      }
    >
      <div className="space-y-5">
        {/* Progress Summary */}
        <div className="rounded-lg border border-[#E5E7EB] bg-[#F8FAFC] p-4 dark:border-[#1E293B] dark:bg-[#0B1120]">
          <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <p className="text-sm font-semibold text-[#172033] tabular-nums dark:text-[#F8FAFC]">
                {stats.submitted} / {stats.totalAssigned} Students Submitted
              </p>
              <p className="mt-0.5 flex items-center gap-1.5 text-xs text-[#64748B] dark:text-[#94A3B8]">
                <Calendar className="h-3.5 w-3.5" />
                Due {formatDate(assignment.dueDate)}
              </p>
            </div>
            <span className="text-lg font-semibold tabular-nums text-[#3730A3] dark:text-[#A5B4FC]">
              {stats.completionRate}% Class Completion
            </span>
          </div>
          <ProgressBar
            value={stats.submitted}
            max={stats.totalAssigned}
            size="lg"
          />
          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-xs text-[#64748B] dark:text-[#94A3B8]">
            <span>
              <strong className="font-semibold text-[#15803D] dark:text-[#4ADE80]">
                {stats.submitted}
              </strong>{' '}
              Submitted
            </span>
            <span>
              <strong className="font-semibold text-[#B45309] dark:text-[#FBBF24]">
                {stats.pending}
              </strong>{' '}
              Pending
            </span>
            <span>
              <strong className="font-semibold text-[#B91C1C] dark:text-[#F87171]">
                {stats.overdue}
              </strong>{' '}
              Overdue
            </span>
          </div>
        </div>

        {/* Desktop Table */}
        <div className="hidden overflow-hidden rounded-lg border border-[#E5E7EB] sm:block dark:border-[#1E293B]">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#E5E7EB] bg-[#F8FAFC] text-xs font-medium text-[#64748B] dark:border-[#1E293B] dark:bg-[#0B1120] dark:text-[#94A3B8]">
              <tr>
                <th className="px-4 py-2.5">Student</th>
                <th className="px-4 py-2.5">Email</th>
                <th className="px-4 py-2.5">Status</th>
                <th className="px-4 py-2.5">Submitted On</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E7EB] bg-white dark:divide-[#1E293B] dark:bg-[#0F172A]">
              {assignedStudents.map((student) => {
                const status = getStudentAssignmentStatus(assignment, student.id);
                const submittedAt = assignment.submissions?.[student.id]?.submittedAt;
                return (
                  <tr key={student.id}>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <Avatar name={student.name} role="student" size="sm" />
                        <span className="text-xs font-medium text-[#172033] dark:text-[#F1F5F9]">
                          {student.name}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-[#64748B] dark:text-[#94A3B8]">
                      {student.email}
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={status} showDot>
                        {status}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-xs tabular-nums text-[#64748B] dark:text-[#94A3B8]">
                      {status === 'Submitted' ? formatDateTime(submittedAt) : '—'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Mobile Stacked List */}
        <div className="divide-y divide-[#E5E7EB] overflow-hidden rounded-lg border border-[#E5E7EB] sm:hidden dark:divide-[#1E293B] dark:border-[#1E293B]">
          {assignedStudents.map((student) => {
            const status = getStudentAssignmentStatus(assignment, student.id);
            const submittedAt = assignment.submissions?.[student.id]?.submittedAt;
            return (
              <div key={student.id} className="bg-white p-3.5 dark:bg-[#0F172A]">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <Avatar name={student.name} role="student" size="sm" />
                    <div className="min-w-0">
                      <p className="truncate text-xs font-medium text-[#172033] dark:text-[#F1F5F9]">
                        {student.name}
                      </p>
                      <p className="truncate text-[11px] text-[#64748B] dark:text-[#94A3B8]">
                        {student.email}
                      </p>
                    </div>
                  </div>
                  <Badge variant={status} showDot>
                    {status}
                  </Badge>
                </div>
                {status === 'Submitted' && (
                  <p className="mt-2 text-[11px] text-[#64748B] dark:text-[#94A3B8]">
                    Submitted {formatDateTime(submittedAt)}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </Modal>
  );
}
