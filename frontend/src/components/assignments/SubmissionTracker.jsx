import { useState, useMemo } from 'react';
import { Calendar, ExternalLink, Crown } from 'lucide-react';
import { Modal } from '../common/Modal';
import { Badge } from '../common/Badge';
import { ProgressBar } from '../common/ProgressBar';
import { Avatar } from '../common/Avatar';
import { Button } from '../common/Button';
import { formatDeadline, formatDateTime } from '../../utils/dateUtils';
import {
  getAssignmentSubmissionStats,
  getStudentAssignmentStatus,
  getGroupAssignmentStatus,
  getSubmissionType,
  getSubmissionLink,
  getGroupsForCourse,
} from '../../utils/calculations';

export function SubmissionTracker({
  assignment,
  students,
  groups = [],
  isOpen,
  onClose,
}) {
  const [filter, setFilter] = useState('All');

  const isGroup = assignment ? getSubmissionType(assignment) === 'group' : false;
  const link = assignment ? getSubmissionLink(assignment) : '';
  const stats = assignment
    ? getAssignmentSubmissionStats(assignment, groups)
    : null;

  const studentMap = useMemo(() => {
    const map = {};
    for (const s of students) map[s.id] = s;
    return map;
  }, [students]);

  const rows = useMemo(() => {
    if (!assignment) return [];

    if (isGroup) {
      const courseGroups = getGroupsForCourse(groups, assignment.courseId);
      return courseGroups
        .map((group) => {
          const status = getGroupAssignmentStatus(assignment, group.id);
          const record = assignment.groupSubmissions?.[group.id];
          const leader = studentMap[group.leaderId];
          const memberNames = group.memberIds
            .map((id) => studentMap[id]?.name)
            .filter(Boolean);
          return {
            id: group.id,
            group,
            leaderName: leader?.name || '—',
            memberNames,
            status,
            submittedAt: record?.submittedAt || null,
            acknowledgedByName: record?.acknowledgedByName || leader?.name || 'Leader',
          };
        })
        .filter((row) => {
          if (filter === 'Submitted') return row.status === 'Submitted';
          if (filter === 'Pending') return row.status !== 'Submitted';
          return true;
        });
    }

    return assignment.assignedStudentIds
      .map((id) => students.find((s) => s.id === id))
      .filter(Boolean)
      .map((student) => {
        const status = getStudentAssignmentStatus(assignment, student.id);
        const submittedAt = assignment.submissions?.[student.id]?.submittedAt;
        return {
          id: student.id,
          student,
          status,
          submittedAt,
        };
      })
      .filter((row) => {
        if (filter === 'Submitted') return row.status === 'Submitted';
        if (filter === 'Pending') return row.status !== 'Submitted';
        return true;
      });
  }, [assignment, isGroup, groups, students, studentMap, filter]);

  if (!assignment || !stats) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isGroup ? 'Group Submission Tracking' : 'Submission Tracking'}
      description={assignment.title}
      size="lg"
      footer={
        <div className="flex w-full flex-wrap items-center justify-between gap-2">
          {link ? (
            <a
              href={link}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-white px-3 text-xs font-medium text-[#172033] hover:bg-[#F8FAFC] dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#F1F5F9]"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span>Open OneDrive Folder</span>
            </a>
          ) : (
            <span />
          )}
          <Button variant="secondary" size="sm" onClick={onClose}>
            Close
          </Button>
        </div>
      }
    >
      <div className="space-y-4">
        {/* Progress Summary */}
        <div className="rounded-lg border border-[#E5E7EB] bg-[#F8FAFC] p-4 dark:border-[#1E293B] dark:bg-[#0B1120]">
          <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-sm font-semibold text-[#172033] tabular-nums dark:text-[#F8FAFC]">
                  {stats.submitted} / {stats.totalAssigned} {stats.unitLabelTitle} Submitted
                </p>
                <Badge variant={isGroup ? 'group' : 'individual'}>
                  {isGroup ? 'Group' : 'Individual'}
                </Badge>
              </div>
              <p className="mt-1 flex items-center gap-1.5 text-xs text-[#64748B] dark:text-[#94A3B8]">
                <Calendar className="h-3.5 w-3.5" />
                Due {formatDeadline(assignment.dueDate)}
              </p>
            </div>
            <span className="text-lg font-semibold tabular-nums text-[#3730A3] dark:text-[#A5B4FC]">
              {stats.completionRate}% Completion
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

        {/* Filter pills */}
        <div className="flex items-center gap-1.5">
          {['All', 'Submitted', 'Pending'].map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                filter === tab
                  ? 'border-[#3730A3] bg-[#EEF2FF] text-[#3730A3] dark:border-[#6366F1] dark:bg-[#1E1B4B]/70 dark:text-[#A5B4FC]'
                  : 'border-[#E5E7EB] bg-white text-[#475569] hover:bg-[#F8FAFC] dark:border-[#334155] dark:bg-[#1E293B]/60 dark:text-[#CBD5E1]'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {rows.length === 0 ? (
          <p className="rounded-lg border border-dashed border-[#CBD5E1] py-8 text-center text-xs text-[#64748B] dark:border-[#334155] dark:text-[#94A3B8]">
            {isGroup && stats.totalAssigned === 0
              ? 'No student groups have been formed in this course yet.'
              : `No ${filter.toLowerCase()} ${isGroup ? 'groups' : 'students'} found.`}
          </p>
        ) : isGroup ? (
          /* Group Submission List */
          <div className="divide-y divide-[#E5E7EB] overflow-hidden rounded-lg border border-[#E5E7EB] dark:divide-[#1E293B] dark:border-[#1E293B]">
            {rows.map((row) => (
              <div
                key={row.id}
                className="flex flex-col gap-2 bg-white px-4 py-3 sm:flex-row sm:items-center sm:justify-between dark:bg-[#0F172A]"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-semibold text-[#172033] dark:text-[#F8FAFC]">
                      {row.group.name}
                    </p>
                    <Badge variant="leader">
                      <Crown className="h-3 w-3" />
                      <span>{row.leaderName}</span>
                    </Badge>
                  </div>
                  <p className="mt-0.5 text-xs text-[#64748B] dark:text-[#94A3B8]">
                    Members: {row.memberNames.join(', ') || 'None'}
                  </p>
                  {row.status === 'Submitted' && (
                    <p className="mt-1 text-xs font-medium text-[#15803D] dark:text-[#4ADE80]">
                      Acknowledged by {row.acknowledgedByName} on{' '}
                      {formatDateTime(row.submittedAt)}
                    </p>
                  )}
                </div>
                <Badge variant={row.status} showDot className="self-start sm:self-center">
                  {row.status}
                </Badge>
              </div>
            ))}
          </div>
        ) : (
          <>
            {/* Desktop Individual Table */}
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
                  {rows.map(({ id, student, status, submittedAt }) => (
                    <tr key={id}>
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
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Individual Stacked List */}
            <div className="divide-y divide-[#E5E7EB] overflow-hidden rounded-lg border border-[#E5E7EB] sm:hidden dark:divide-[#1E293B] dark:border-[#1E293B]">
              {rows.map(({ id, student, status, submittedAt }) => (
                <div key={id} className="bg-white p-3.5 dark:bg-[#0F172A]">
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
              ))}
            </div>
          </>
        )}
      </div>
    </Modal>
  );
}
