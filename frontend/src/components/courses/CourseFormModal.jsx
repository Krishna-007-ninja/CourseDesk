import { useState, useEffect } from 'react';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { Avatar } from '../common/Avatar';
import { validateCourseForm } from '../../utils/validation';

export function CourseFormModal({ isOpen, onClose, onSubmit, students }) {
  const [values, setValues] = useState({
    code: '',
    name: '',
    description: '',
    semester: 'Fall 2026',
    enrolledStudentIds: [],
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!isOpen) return;
    setValues({
      code: '',
      name: '',
      description: '',
      semester: 'Fall 2026',
      enrolledStudentIds: students.map((s) => s.id),
    });
    setErrors({});
  }, [isOpen, students]);

  const toggleStudent = (studentId) => {
    setValues((prev) => ({
      ...prev,
      enrolledStudentIds: prev.enrolledStudentIds.includes(studentId)
        ? prev.enrolledStudentIds.filter((id) => id !== studentId)
        : [...prev.enrolledStudentIds, studentId],
    }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const validationErrors = validateCourseForm(values);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const result = onSubmit(values);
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

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Create Course"
      description="Create a new course and enroll students."
      size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="course-form" variant="primary">
            Create Course
          </Button>
        </>
      }
    >
      <form id="course-form" onSubmit={handleSubmit} noValidate className="space-y-4">
        {errors.form && (
          <div
            role="alert"
            className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-xs text-[#B91C1C]"
          >
            {errors.form}
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="course-code"
              className="mb-1.5 block text-xs font-medium text-[#172033] dark:text-[#F1F5F9]"
            >
              Course Code <span className="text-[#DC2626]">*</span>
            </label>
            <input
              id="course-code"
              type="text"
              value={values.code}
              onChange={(e) => {
                setValues((prev) => ({ ...prev, code: e.target.value }));
                if (errors.code) setErrors((prev) => ({ ...prev, code: undefined }));
              }}
              placeholder="e.g., CS 401"
              className={`${inputBase} ${errors.code ? inputError : inputNormal}`}
            />
            {errors.code && (
              <p className="mt-1 text-xs text-[#DC2626] dark:text-[#F87171]">
                {errors.code}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="course-semester"
              className="mb-1.5 block text-xs font-medium text-[#172033] dark:text-[#F1F5F9]"
            >
              Semester
            </label>
            <input
              id="course-semester"
              type="text"
              value={values.semester}
              onChange={(e) =>
                setValues((prev) => ({ ...prev, semester: e.target.value }))
              }
              placeholder="e.g., Fall 2026"
              className={`${inputBase} ${inputNormal}`}
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="course-name"
            className="mb-1.5 block text-xs font-medium text-[#172033] dark:text-[#F1F5F9]"
          >
            Course Name <span className="text-[#DC2626]">*</span>
          </label>
          <input
            id="course-name"
            type="text"
            value={values.name}
            onChange={(e) => {
              setValues((prev) => ({ ...prev, name: e.target.value }));
              if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
            }}
            placeholder="e.g., Distributed Systems"
            className={`${inputBase} ${errors.name ? inputError : inputNormal}`}
          />
          {errors.name && (
            <p className="mt-1 text-xs text-[#DC2626] dark:text-[#F87171]">
              {errors.name}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="course-description"
            className="mb-1.5 block text-xs font-medium text-[#172033] dark:text-[#F1F5F9]"
          >
            Description <span className="text-[#DC2626]">*</span>
          </label>
          <textarea
            id="course-description"
            rows={3}
            value={values.description}
            onChange={(e) => {
              setValues((prev) => ({ ...prev, description: e.target.value }));
              if (errors.description) {
                setErrors((prev) => ({ ...prev, description: undefined }));
              }
            }}
            placeholder="Brief syllabus overview..."
            className={`${inputBase} resize-y ${errors.description ? inputError : inputNormal}`}
          />
          {errors.description && (
            <p className="mt-1 text-xs text-[#DC2626] dark:text-[#F87171]">
              {errors.description}
            </p>
          )}
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between text-xs">
            <span className="font-medium text-[#172033] dark:text-[#F1F5F9]">
              Enrolled Students
            </span>
            <span className="text-[#64748B] dark:text-[#94A3B8]">
              {values.enrolledStudentIds.length} of {students.length} enrolled
            </span>
          </div>
          <div className="max-h-48 divide-y divide-[#E5E7EB] overflow-y-auto rounded-lg border border-[#E5E7EB] dark:divide-[#1E293B] dark:border-[#334155]">
            {students.map((student) => (
              <label
                key={student.id}
                className="flex items-center gap-2.5 px-3 py-2 hover:bg-[#F8FAFC] dark:hover:bg-[#1E293B]/50 cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={values.enrolledStudentIds.includes(student.id)}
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
              </label>
            ))}
          </div>
        </div>
      </form>
    </Modal>
  );
}
