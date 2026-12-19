import { Calendar, ExternalLink, CheckCircle2, Clock, User } from 'lucide-react';
import { Modal } from '../common/Modal';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';
import {
  formatDate,
  formatDateTime,
  getDueRelativeLabel,
} from '../../utils/dateUtils';
import { getStudentAssignmentStatus } from '../../utils/calculations';

export function AssignmentDetailsModal({
  assignment,
  studentId,
  professorName,
  isOpen,
  onClose,
  onRequestSubmit,
}) {
  if (!assignment) return null;

  const status = getStudentAssignmentStatus(assignment, studentId);
  const submissionRecord = assignment.submissions?.[studentId];
  const isSubmitted = status === 'Submitted';
  const isOverdue = status === 'Overdue';

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={assignment.title}
      size="lg"
      footer={
        <div className="flex w-full flex-wrap items-center justify-between gap-2">
          <a
            href={assignment.driveLink}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-white px-3.5 text-sm font-medium text-[#172033] transition-colors hover:bg-[#F8FAFC] dark:border-[#334155] dark:bg-[#1E293B] dark:text-[#F1F5F9] dark:hover:bg-[#273549]"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span>Open Drive Link</span>
          </a>

          <div className="flex items-center gap-2">
            <Button variant="secondary" onClick={onClose}>
              Close
            </Button>
            <Button
              variant={isSubmitted ? 'secondary' : 'primary'}
              disabled={isSubmitted}
              onClick={() => onRequestSubmit(assignment)}
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>{isSubmitted ? 'Submitted' : 'Yes, I have submitted'}</span>
            </Button>
          </div>
        </div>
      }
    >
      <div className="space-y-5">
        {/* Status & Meta bar */}
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 rounded-lg border border-[#E5E7EB] bg-[#F8FAFC] px-4 py-3 dark:border-[#1E293B] dark:bg-[#0B1120]">
          <Badge variant={status} showDot>
            {status}
          </Badge>
          <span className="inline-flex items-center gap-1.5 text-xs text-[#475569] dark:text-[#CBD5E1]">
            <Calendar className="h-3.5 w-3.5 text-[#64748B]" />
            <span>Due {formatDate(assignment.dueDate)}</span>
            {!isSubmitted && (
              <span
                className={`font-medium ${isOverdue ? 'text-[#DC2626] dark:text-[#F87171]' : 'text-[#64748B] dark:text-[#94A3B8]'}`}
              >
                ({getDueRelativeLabel(assignment.dueDate)})
              </span>
            )}
          </span>
          {professorName && (
            <span className="inline-flex items-center gap-1.5 text-xs text-[#475569] dark:text-[#CBD5E1]">
              <User className="h-3.5 w-3.5 text-[#64748B]" />
              <span>{professorName}</span>
            </span>
          )}
        </div>

        {/* Description */}
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#64748B] dark:text-[#94A3B8]">
            Instructions
          </h3>
          <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-[#334155] dark:text-[#CBD5E1]">
            {assignment.description}
          </p>
        </div>

        {/* Drive link */}
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#64748B] dark:text-[#94A3B8]">
            Submission Folder
          </h3>
          <a
            href={assignment.driveLink}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-1.5 inline-flex max-w-full items-center gap-1.5 break-all text-sm font-medium text-[#3730A3] hover:underline dark:text-[#A5B4FC]"
          >
            <span>{assignment.driveLink}</span>
            <ExternalLink className="h-3.5 w-3.5 shrink-0" />
          </a>
        </div>

        {/* Submission receipt */}
        <div
          className={`flex items-start gap-2.5 rounded-lg border px-3.5 py-3 text-xs ${
            isSubmitted
              ? 'border-[#BBF7D0] bg-[#F0FDF4] text-[#166534] dark:border-[#166534] dark:bg-[#052E16]/40 dark:text-[#86EFAC]'
              : isOverdue
                ? 'border-[#FECACA] bg-[#FEF2F2] text-[#991B1B] dark:border-[#991B1B] dark:bg-[#450A0A]/40 dark:text-[#FCA5A5]'
                : 'border-[#E5E7EB] bg-[#F8FAFC] text-[#475569] dark:border-[#1E293B] dark:bg-[#0B1120] dark:text-[#CBD5E1]'
          }`}
        >
          {isSubmitted ? (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          ) : (
            <Clock className="mt-0.5 h-4 w-4 shrink-0" />
          )}
          <div>
            {isSubmitted ? (
              <>
                <p className="font-semibold">Submission confirmed</p>
                <p className="mt-0.5">
                  Recorded on {formatDateTime(submissionRecord?.submittedAt)}.
                </p>
              </>
            ) : isOverdue ? (
              <>
                <p className="font-semibold">Past deadline</p>
                <p className="mt-0.5">
                  Upload your work to the Drive folder above and confirm submission once completed.
                </p>
              </>
            ) : (
              <>
                <p className="font-semibold">Not submitted yet</p>
                <p className="mt-0.5">
                  After uploading your files to Google Drive, click &ldquo;Yes, I have submitted&rdquo; to confirm.
                </p>
              </>
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
}
