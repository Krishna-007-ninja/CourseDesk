import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import { Modal } from './Modal';
import { Button } from './Button';

export function ConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'danger',
}) {
  const isDanger = variant === 'danger';

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      size="sm"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            {cancelLabel}
          </Button>
          <Button
            variant={isDanger ? 'danger' : 'primary'}
            onClick={() => {
              onConfirm();
              onClose();
            }}
          >
            {confirmLabel}
          </Button>
        </>
      }
    >
      <div className="flex items-start gap-3">
        <div
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${
            isDanger
              ? 'border-[#FECACA] bg-[#FEF2F2] text-[#DC2626] dark:border-[#7F1D1D] dark:bg-[#450A0A]/50 dark:text-[#F87171]'
              : 'border-[#C7D2FE] bg-[#EEF2FF] text-[#3730A3] dark:border-[#3730A3] dark:bg-[#1E1B4B]/60 dark:text-[#A5B4FC]'
          }`}
        >
          {isDanger ? (
            <AlertTriangle className="h-4 w-4" />
          ) : (
            <CheckCircle2 className="h-4 w-4" />
          )}
        </div>
        <p className="text-sm leading-relaxed text-[#475569] dark:text-[#CBD5E1]">
          {message}
        </p>
      </div>
    </Modal>
  );
}
