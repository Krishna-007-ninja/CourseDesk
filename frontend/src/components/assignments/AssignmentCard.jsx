import { Calendar, ExternalLink, Eye, CheckCircle2, Users, Crown, UserPlus } from 'lucide-react';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';
import { formatDeadline, formatDateTime, getDueRelativeLabel } from '../../utils/dateUtils';
import {
  getStudentAssignmentStatus,
  getStudentSubmissionRecord,
  getSubmissionType,
  getSubmissionLink,
} from '../../utils/calculations';

export function AssignmentCard({
  assignment,
  studentId,
  professorName,
  courseLabel,
  groups = [],
  onViewDetails,
  onRequestSubmit,
  onOpenGroupActions,
}) {
  const submissionType = getSubmissionType(assignment);
  const isGroup = submissionType === 'group';
  const link = getSubmissionLink(assignment);
  const status = getStudentAssignmentStatus(assignment, studentId, groups);
  const record = getStudentSubmissionRecord(assignment, studentId, groups);
  const studentGroup = isGroup ? record.group : null;
  const isLeader = Boolean(studentGroup && studentGroup.leaderId === studentId);
  const isSubmitted = status === 'Submitted';
  const isOverdue = status === 'Overdue';

  return (
    <article
      className={`flex flex-col rounded-xl border bg-white p-4 transition-all duration-150 sm:p-5 dark:bg-[#0F172A] ${
        isOverdue
          ? 'border-[#FECACA] border-l-4 border-l-[#DC2626] dark:border-[#7F1D1D] dark:border-l-[#EF4444]'
          : 'border-[#E5E7EB] hover:border-[#CBD5E1] dark:border-[#1E293B] dark:hover:border-[#334155]'
      }`}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-sm font-semibold text-[#172033] sm:text-[15px] dark:text-[#F8FAFC]">
              {assignment.title}
            </h3>
            <Badge variant={status} showDot>
              {status}
            </Badge>
            <Badge variant={isGroup ? 'group' : 'individual'}>
              {isGroup ? 'Group' : 'Individual'}
            </Badge>
            {courseLabel && (
              <Badge variant="neutral">{courseLabel}</Badge>
            )}
          </div>

          <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#64748B] sm:text-[13px] dark:text-[#94A3B8]">
            {assignment.description}
          </p>

          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[#64748B] dark:text-[#94A3B8]">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5" />
              <span>Due {formatDeadline(assignment.dueDate)}</span>
              {!isSubmitted && (
                <span
                  className={
                    isOverdue
                      ? 'font-medium text-[#DC2626] dark:text-[#F87171]'
                      : 'text-[#64748B] dark:text-[#94A3B8]'
                  }
                >
                  &middot; {getDueRelativeLabel(assignment.dueDate)}
                </span>
              )}
            </span>

            {professorName && <span>Assigned by {professorName}</span>}

            {!isGroup && isSubmitted && record?.submittedAt && (
              <span className="font-medium text-[#15803D] dark:text-[#4ADE80]">
                Submitted {formatDateTime(record.submittedAt)}
              </span>
            )}
          </div>

          {/* Group-specific status callout */}
          {isGroup && (
            <div className="mt-3">
              {!studentGroup ? (
                <div className="flex flex-col gap-2 rounded-lg border border-[#FDE68A] bg-[#FFFBEB] px-3 py-2.5 text-xs text-[#92400E] sm:flex-row sm:items-center sm:justify-between dark:border-[#92400E] dark:bg-[#451A03]/40 dark:text-[#FCD34D]">
                  <span className="flex items-start gap-2">
                    <Users className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    <span>
                      You are not part of any group. Create or join one to submit this assignment.
                    </span>
                  </span>
                  {onOpenGroupActions && (
                    <div className="flex shrink-0 items-center gap-2">
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => onOpenGroupActions(assignment, 'create')}
                      >
                        Create Group
                      </Button>
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => onOpenGroupActions(assignment, 'join')}
                      >
                        <UserPlus className="h-3.5 w-3.5" />
                        <span>Join Group</span>
                      </Button>
                    </div>
                  )}
                </div>
              ) : isSubmitted ? (
                <div className="flex items-center gap-2 rounded-lg border border-[#BBF7D0] bg-[#F0FDF4] px-3 py-2 text-xs font-medium text-[#166534] dark:border-[#166534] dark:bg-[#052E16]/40 dark:text-[#86EFAC]">
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                  <span>
                    Acknowledged by {record.acknowledgedByName || 'Group Leader'} on{' '}
                    {formatDateTime(record.submittedAt)}
                  </span>
                </div>
              ) : (
                <div className="flex items-center gap-2 rounded-lg border border-[#E5E7EB] bg-[#F8FAFC] px-3 py-2 text-xs text-[#475569] dark:border-[#1E293B] dark:bg-[#0B1120] dark:text-[#CBD5E1]">
                  {isLeader ? (
                    <>
                      <Crown className="h-3.5 w-3.5 shrink-0 text-[#D97706]" />
                      <span>
                        Group <strong>{studentGroup.name}</strong> &middot; You are the group leader and can acknowledge submission for your team.
                      </span>
                    </>
                  ) : (
                    <>
                      <Users className="h-3.5 w-3.5 shrink-0 text-[#64748B]" />
                      <span>
                        Group <strong>{studentGroup.name}</strong> &middot; Waiting for the group leader to acknowledge submission.
                      </span>
                    </>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#F1F5F9] pt-3.5 dark:border-[#1E293B]">
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => onViewDetails(assignment)}
          >
            <Eye className="h-3.5 w-3.5" />
            <span>View Details</span>
          </Button>
          {link && (
            <a
              href={link}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-white px-3 text-xs font-medium text-[#172033] transition-colors hover:bg-[#F8FAFC] dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#F1F5F9] dark:hover:bg-[#273549]"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span>OneDrive Link</span>
            </a>
          )}
        </div>

        {/* Action button: Individual OR Group Leader */}
        {isGroup ? (
          isSubmitted ? (
            <Button variant="secondary" size="sm" disabled>
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>Acknowledged</span>
            </Button>
          ) : studentGroup && isLeader ? (
            <Button
              variant="primary"
              size="sm"
              onClick={() => onRequestSubmit(assignment)}
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>Yes, I have submitted</span>
            </Button>
          ) : studentGroup ? (
            <Button variant="secondary" size="sm" disabled>
              <Crown className="h-3.5 w-3.5" />
              <span>Leader submits</span>
            </Button>
          ) : null
        ) : (
          <Button
            variant={isSubmitted ? 'secondary' : 'primary'}
            size="sm"
            disabled={isSubmitted}
            onClick={() => onRequestSubmit(assignment)}
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>{isSubmitted ? 'Submitted' : 'Yes, I have submitted'}</span>
          </Button>
        )}
      </div>
    </article>
  );
}
