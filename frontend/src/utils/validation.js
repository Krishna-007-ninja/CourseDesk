import { isPastDate } from './dateUtils';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isValidUrl(value) {
  if (!value || typeof value !== 'string') return false;
  try {
    const url = new URL(value.trim());
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

export function validateLoginForm(values) {
  const errors = {};

  if (!values.email || !values.email.trim()) {
    errors.email = 'Email address is required.';
  } else if (!EMAIL_PATTERN.test(values.email.trim())) {
    errors.email = 'Enter a valid email address.';
  }

  if (!values.password || !values.password.trim()) {
    errors.password = 'Password is required.';
  }

  return errors;
}

export function validateRegisterForm(values) {
  const errors = {};

  if (!values.name || !values.name.trim()) {
    errors.name = 'Full name is required.';
  } else if (values.name.trim().length < 2) {
    errors.name = 'Name must be at least 2 characters long.';
  }

  if (!values.email || !values.email.trim()) {
    errors.email = 'Email address is required.';
  } else if (!EMAIL_PATTERN.test(values.email.trim())) {
    errors.email = 'Enter a valid email address.';
  }

  if (!values.password || values.password.length < 6) {
    errors.password = 'Password must be at least 6 characters long.';
  }

  if (values.confirmPassword !== values.password) {
    errors.confirmPassword = 'Passwords do not match.';
  }

  if (!values.role || !['student', 'professor', 'admin'].includes(values.role)) {
    errors.role = 'Please select a role.';
  }

  return errors;
}

export function validateCourseForm(values) {
  const errors = {};

  if (!values.code || !values.code.trim()) {
    errors.code = 'Course code is required (e.g., CS 401).';
  }

  if (!values.name || !values.name.trim()) {
    errors.name = 'Course name is required.';
  } else if (values.name.trim().length < 3) {
    errors.name = 'Course name must be at least 3 characters long.';
  }

  if (!values.description || !values.description.trim()) {
    errors.description = 'Course description is required.';
  }

  return errors;
}

export function validateGroupForm(values) {
  const errors = {};

  if (!values.name || !values.name.trim()) {
    errors.name = 'Group name is required.';
  } else if (values.name.trim().length < 2) {
    errors.name = 'Group name must be at least 2 characters long.';
  }

  return errors;
}

export function validateAssignmentForm(
  values,
  { isEditing = false, originalDueDate = '', requireCourse = false } = {}
) {
  const errors = {};

  if (requireCourse && (!values.courseId || !values.courseId.trim())) {
    errors.courseId = 'Please select a course for this assignment.';
  }

  if (!values.title || !values.title.trim()) {
    errors.title = 'Assignment title is required.';
  } else if (values.title.trim().length < 3) {
    errors.title = 'Title must be at least 3 characters long.';
  }

  if (!values.description || !values.description.trim()) {
    errors.description = 'Description is required.';
  }

  if (!values.dueDate || !values.dueDate.trim()) {
    errors.dueDate = 'Deadline date and time are required.';
  } else if (!isEditing && isPastDate(values.dueDate)) {
    errors.dueDate = 'Deadline cannot be in the past for a new assignment.';
  } else if (
    isEditing &&
    values.dueDate !== originalDueDate &&
    isPastDate(values.dueDate)
  ) {
    errors.dueDate = 'Updated deadline cannot be in the past.';
  }

  const linkValue = values.oneDriveLink ?? values.driveLink ?? '';
  if (!linkValue || !linkValue.trim()) {
    errors.oneDriveLink = 'OneDrive / Drive link is required.';
    errors.driveLink = 'OneDrive / Drive link is required.';
  } else if (!isValidUrl(linkValue)) {
    errors.oneDriveLink = 'Enter a valid URL starting with https:// or http://.';
    errors.driveLink = 'Enter a valid URL starting with https:// or http://.';
  }

  const isGroup = values.submissionType === 'group';
  if (
    !isGroup &&
    (!Array.isArray(values.assignedStudentIds) ||
      values.assignedStudentIds.length === 0)
  ) {
    errors.assignedStudentIds = 'Select at least one student to assign this work.';
  }

  return errors;
}
