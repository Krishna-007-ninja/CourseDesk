import { useState, useEffect } from 'react';
import { User, Users } from 'lucide-react';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { validateAssignmentForm } from '../../utils/validation';
import { getNowDateTimeLocalString, toDateTimeLocalValue } from '../../utils/dateUtils';
import { Avatar } from '../common/Avatar';
import { getSubmissionLink, getSubmissionType } from '../../utils/calculations';

const EMPTY_FORM = {
  courseId: '',
  title: '',
  description: '',
  dueDate: '',
  oneDriveLink: '',
  submissionType: 'individual',
  assignedStudentIds: [],
};

export function AssignmentForm({
  isOpen,
  onClose,
  onSubmit,
  students,
  courses = [],
  lockedCourseId = null,
  initialAssignment = null,
}) {
  const isEditing = Boolean(initialAssignment);
  const [values, setValues] = useState(EMPTY_FORM);
  const [allocationMode, setAllocationMode] = useState('all');
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!isOpen) return;

    if (initialAssignment) {
      const assigned = initialAssignment.assignedStudentIds || [];
      const link = getSubmissionLink(initialAssignment);
      setValues({
        courseId: lockedCourseId || initialAssignment.courseId || courses[0]?.id || '',
        title: initialAssignment.title || '',
        description: initialAssignment.description || '',
        dueDate: toDateTimeLocalValue(initialAssignment.dueDate),
        oneDriveLink: link,
        submissionType: getSubmissionType(initialAssignment),
        assignedStudentIds: assigned,
      });
      const allIds = students.map((s) => s.id);
      const isAll =
        allIds.length > 0 && allIds.every((id) => assigned.includes(id));
      setAllocationMode(isAll ? 'all' : 'selected');
    } else {
      setValues({
        ...EMPTY_FORM,
        courseId: lockedCourseId || courses[0]?.id || '',
        assignedStudentIds: students.map((s) => s.id),
      });
      setAllocationMode('all');
    }
    setErrors({});
  }, [isOpen, initialAssignment, students, courses, lockedCourseId]);

  const handleFieldChange = (field, value) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleModeChange = (mode) => {
    setAllocationMode(mode);
    if (mode === 'all') {
      handleFieldChange(
        'assignedStudentIds',
        students.map((s) => s.id)
      );
    } else if (isEditing && initialAssignment) {
      handleFieldChange('assignedStudentIds', initialAssignment.assignedStudentIds);
    } else {
      handleFieldChange('assignedStudentIds', []);
    }
  };

  const toggleStudent = (studentId) => {
    const exists = values.assignedStudentIds.includes(studentId);
    const nextIds = exists
      ? values.assignedStudentIds.filter((id) => id !== studentId)
      : [...values.assignedStudentIds, studentId];
    handleFieldChange('assignedStudentIds', nextIds);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const validationErrors = validateAssignmentForm(values, {
      isEditing,
      originalDueDate: initialAssignment
        ? toDateTimeLocalValue(initialAssignment.dueDate)
        : '',
      requireCourse: courses.length > 0,
    });

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const result = onSubmit({
      ...values,
      driveLink: values.oneDriveLink,
    });
    if (result?.ok) {
      onClose();
    } else if (result?.error) {
      setErrors({ form: result.error });
    }
  };

  const inputBase =
    'w-full rounded-lg border bg-white px-3 py-2 text-sm text-[#172033] placeholder-[#94A3B8] transition-colors focus:border-[#3730A3] focus:outline-none dark:bg-[#0B1120] dark:text-[#F1F5F9] dark:placeholder-[#64748B]';
  const inputNormal = 'border-[#E5E7EB] dark:border-[#334155]';
  const inputError = 'border-[#DC2626] dark:border-[#EF4444]';

  const isGroup = values.submissionType === 'group';

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? 'Edit Assignment' : 'Create Assignment'}
      description={
        isEditing
          ? 'Update assignment details, deadline, submission type, or student allocation.'
          : 'Create a new individual or group assignment with deadline and OneDrive submission link.'
      }
      size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="assignment-form" variant="primary">
            {isEditing ? 'Save Changes' : 'Create Assignment'}
          </Button>
        </>
      }
    >
      <form id="assignment-form" onSubmit={handleSubmit} noValidate className="space-y-4">
        {errors.form && (
          <div
            role="alert"
            className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-xs text-[#B91C1C]"
          >
            {errors.form}
          </div>
        )}

        {/* Course selector (hidden when locked inside a course page, or displayed disabled) */}
        {courses.length > 0 && !lockedCourseId && (
          <div>
            <label
              htmlFor="assignment-course"
              className="mb-1.5 block text-xs font-medium text-[#172033] dark:text-[#F1F5F9]"
            >
              Course <span className="text-[#DC2626]">*</span>
            </label>
            <select
              id="assignment-course"
              value={values.courseId}
              onChange={(e) => handleFieldChange('courseId', e.target.value)}
              className={`${inputBase} ${errors.courseId ? inputError : inputNormal}`}
            >
              {courses.map((course) => (
                <option key={course.id} value={course.id}>
                  {course.code} — {course.name}
                </option>
              ))}
            </select>
            {errors.courseId && (
              <p className="mt-1 text-xs text-[#DC2626] dark:text-[#F87171]">
                {errors.courseId}
              </p>
            )}
          </div>
        )}

        <div>
          <label
            htmlFor="assignment-title"
            className="mb-1.5 block text-xs font-medium text-[#172033] dark:text-[#F1F5F9]"
          >
            Assignment Title <span className="text-[#DC2626]">*</span>
          </label>
          <input
            id="assignment-title"
            type="text"
            value={values.title}
            onChange={(e) => handleFieldChange('title', e.target.value)}
            placeholder="e.g., React Hooks State Management Lab"
            className={`${inputBase} ${errors.title ? inputError : inputNormal}`}
          />
          {errors.title && (
            <p className="mt-1 text-xs text-[#DC2626] dark:text-[#F87171]">
              {errors.title}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="assignment-description"
            className="mb-1.5 block text-xs font-medium text-[#172033] dark:text-[#F1F5F9]"
          >
            Description <span className="text-[#DC2626]">*</span>
          </label>
          <textarea
            id="assignment-description"
            rows={4}
            value={values.description}
            onChange={(e) => handleFieldChange('description', e.target.value)}
            placeholder="Provide clear instructions, deliverables, and submission requirements..."
            className={`${inputBase} resize-y ${errors.description ? inputError : inputNormal}`}
          />
          {errors.description && (
            <p className="mt-1 text-xs text-[#DC2626] dark:text-[#F87171]">
              {errors.description}
            </p>
          )}
        </div>

        {/* Submission Type */}
        <div>
          <span className="mb-1.5 block text-xs font-medium text-[#172033] dark:text-[#F1F5F9]">
            Submission Type <span className="text-[#DC2626]">*</span>
          </span>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {[
              {
                id: 'individual',
                label: 'Individual',
                desc: 'Each student acknowledges independently.',
                icon: User,
              },
              {
                id: 'group',
                label: 'Group',
                desc: 'One acknowledgement per group by the leader.',
                icon: Users,
              },
            ].map(({ id, label, desc, icon: Icon }) => {
              const active = values.submissionType === id;
              return (
                <label
                  key={id}
                  className={`flex items-start gap-2.5 rounded-lg border p-2.5 text-xs transition-colors cursor-pointer ${
                    active
                      ? 'border-[#3730A3] bg-[#EEF2FF]/60 dark:border-[#6366F1] dark:bg-[#1E1B4B]/40'
                      : 'border-[#E5E7EB] hover:bg-[#F8FAFC] dark:border-[#334155] dark:hover:bg-[#1E293B]/60'
                  }`}
                >
                  <input
                    type="radio"
                    name="submissionType"
                    checked={active}
                    onChange={() => handleFieldChange('submissionType', id)}
                    className="mt-0.5 accent-[#3730A3]"
                  />
                  <div>
                    <p className="inline-flex items-center gap-1.5 font-semibold text-[#172033] dark:text-[#F1F5F9]">
                      <Icon className="h-3.5 w-3.5" />
                      {label}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#64748B] dark:text-[#94A3B8]">
                      {desc}
                    </p>
                  </div>
                </label>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="assignment-dueDate"
              className="mb-1.5 block text-xs font-medium text-[#172033] dark:text-[#F1F5F9]"
            >
              Deadline (Date &amp; Time) <span className="text-[#DC2626]">*</span>
            </label>
            <input
              id="assignment-dueDate"
              type="datetime-local"
              min={isEditing ? undefined : getNowDateTimeLocalString()}
              value={values.dueDate}
              onChange={(e) => handleFieldChange('dueDate', e.target.value)}
              className={`${inputBase} ${errors.dueDate ? inputError : inputNormal}`}
            />
            {errors.dueDate && (
              <p className="mt-1 text-xs text-[#DC2626] dark:text-[#F87171]">
                {errors.dueDate}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="assignment-oneDriveLink"
              className="mb-1.5 block text-xs font-medium text-[#172033] dark:text-[#F1F5F9]"
            >
              OneDrive Link <span className="text-[#DC2626]">*</span>
            </label>
            <input
              id="assignment-oneDriveLink"
              type="url"
              value={values.oneDriveLink}
              onChange={(e) => handleFieldChange('oneDriveLink', e.target.value)}
              placeholder="https://onedrive.live.com/..."
              className={`${inputBase} ${errors.oneDriveLink ? inputError : inputNormal}`}
            />
            {errors.oneDriveLink && (
              <p className="mt-1 text-xs text-[#DC2626] dark:text-[#F87171]">
                {errors.oneDriveLink}
              </p>
            )}
          </div>
        </div>

        {/* Student allocation (Individual mode) */}
        {isGroup ? (
          <div className="rounded-lg border border-[#DDD6FE] bg-[#F5F3FF]/60 p-3.5 text-xs text-[#5B21B6] dark:border-[#5B21B6] dark:bg-[#2E1065]/30 dark:text-[#C4B5FD]">
            <p className="font-semibold">Automatic Course Group Distribution</p>
            <p className="mt-0.5 leading-relaxed">
              This group assignment is visible to every enrolled student in the selected course. Progress is tracked per course group, and only each group&apos;s leader can acknowledge submission.
            </p>
          </div>
        ) : (
          <div className="rounded-lg border border-[#E5E7EB] p-3.5 dark:border-[#1E293B]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-medium text-[#172033] dark:text-[#F1F5F9]">
                Student Allocation <span className="text-[#DC2626]">*</span>
              </span>
              <span className="text-xs text-[#64748B] dark:text-[#94A3B8]">
                {values.assignedStudentIds.length} of {students.length} selected
              </span>
            </div>

            <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
              <label
                className={`flex items-start gap-2.5 rounded-lg border p-2.5 text-xs transition-colors cursor-pointer ${
                  allocationMode === 'all'
                    ? 'border-[#3730A3] bg-[#EEF2FF]/60 dark:border-[#6366F1] dark:bg-[#1E1B4B]/40'
                    : 'border-[#E5E7EB] hover:bg-[#F8FAFC] dark:border-[#334155] dark:hover:bg-[#1E293B]/60'
                }`}
              >
                <input
                  type="radio"
                  name="allocationMode"
                  checked={allocationMode === 'all'}
                  onChange={() => handleModeChange('all')}
                  className="mt-0.5 accent-[#3730A3]"
                />
                <div>
                  <p className="font-semibold text-[#172033] dark:text-[#F1F5F9]">
                    All Students
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#64748B] dark:text-[#94A3B8]">
                    Assign to all {students.length} students
                  </p>
                </div>
              </label>

              <label
                className={`flex items-start gap-2.5 rounded-lg border p-2.5 text-xs transition-colors cursor-pointer ${
                  allocationMode === 'selected'
                    ? 'border-[#3730A3] bg-[#EEF2FF]/60 dark:border-[#6366F1] dark:bg-[#1E1B4B]/40'
                    : 'border-[#E5E7EB] hover:bg-[#F8FAFC] dark:border-[#334155] dark:hover:bg-[#1E293B]/60'
                }`}
              >
                <input
                  type="radio"
                  name="allocationMode"
                  checked={allocationMode === 'selected'}
                  onChange={() => handleModeChange('selected')}
                  className="mt-0.5 accent-[#3730A3]"
                />
                <div>
                  <p className="font-semibold text-[#172033] dark:text-[#F1F5F9]">
                    Selected Students
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#64748B] dark:text-[#94A3B8]">
                    Pick individual students below
                  </p>
                </div>
              </label>
            </div>

            {allocationMode === 'selected' && (
              <div className="mt-3 max-h-52 divide-y divide-[#E5E7EB] overflow-y-auto rounded-lg border border-[#E5E7EB] dark:divide-[#1E293B] dark:border-[#334155]">
                {students.map((student) => {
                  const checked = values.assignedStudentIds.includes(student.id);
                  const prevStatus =
                    isEditing &&
                    initialAssignment?.submissions?.[student.id]?.status ===
                      'Submitted';
                  return (
                    <label
                      key={student.id}
                      className="flex items-center justify-between gap-3 px-3 py-2.5 hover:bg-[#F8FAFC] dark:hover:bg-[#1E293B]/50 cursor-pointer"
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleStudent(student.id)}
                          className="h-4 w-4 rounded accent-[#3730A3]"
                        />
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
                      {prevStatus && (
                        <span className="shrink-0 text-[11px] font-medium text-[#15803D] dark:text-[#4ADE80]">
                          Submitted
                        </span>
                      )}
                    </label>
                  );
                })}
              </div>
            )}

            {errors.assignedStudentIds && (
              <p className="mt-2 text-xs text-[#DC2626] dark:text-[#F87171]">
                {errors.assignedStudentIds}
              </p>
            )}
          </div>
        )}
      </form>
    </Modal>
  );
}
