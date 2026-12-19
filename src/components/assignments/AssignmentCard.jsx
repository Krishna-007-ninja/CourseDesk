import { Calendar, ExternalLink, Eye, CheckCircle2 } from 'lucide-react';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';
import { formatDate, formatDateTime, getDueRelativeLabel } from '../../utils/dateUtils';
import { getStudentAssignmentStatus } from '../../utils/calculations';

export function AssignmentCard({
  assignment,
  studentId,
  professorName,
  onViewDetails,
  onRequestSubmit,
}) {
  const status = getStudentAssignmentStatus(assignment, studentId);
  const submissionRecord = assignment.submissions?.[studentId];
  const isSubmitted = status === 'Submitted';
  const isOverdue = status === 'Overdue';

  return (
    <article
      className={`flex flex-col rounded-xl border bg-white p-4 transition-colors sm:p-5 dark:bg-[#0F172A] ${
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
          </div>

          <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#64748B] sm:text-[13px] dark:text-[#94A3B8]">
            {assignment.description}
          </p>

          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[#64748B] dark:text-[#94A3B8]">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5" />
              <span>Due {formatDate(assignment.dueDate)}</span>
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

            {isSubmitted && submissionRecord?.submittedAt && (
              <span className="text-[#15803D] dark:text-[#4ADE80]">
                Submitted {formatDateTime(submissionRecord.submittedAt)}
              </span>
            )}
          </div>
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
          <a
            href={assignment.driveLink}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-white px-3 text-xs font-medium text-[#172033] transition-colors hover:bg-[#F8FAFC] dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#F1F5F9] dark:hover:bg-[#273549]"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span>Drive Link</span>
          </a>
        </div>

        <Button
          variant={isSubmitted ? 'secondary' : 'primary'}
          size="sm"
          disabled={isSubmitted}
          onClick={() => onRequestSubmit(assignment)}
        >
          <CheckCircle2 className="h-3.5 w-3.5" />
          <span>{isSubmitted ? 'Submitted' : 'Yes, I have submitted'}</span>
        </Button>
      </div>
    </article>
  );
}
