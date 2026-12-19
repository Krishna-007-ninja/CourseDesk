import { isPastDate } from './dateUtils';

export function isValidUrl(value) {
  if (!value || typeof value !== 'string') return false;
  try {
    const url = new URL(value.trim());
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

export function validateAssignmentForm(values, { isEditing = false, originalDueDate = '' } = {}) {
  const errors = {};

  if (!values.title || !values.title.trim()) {
    errors.title = 'Assignment title is required.';
  } else if (values.title.trim().length < 3) {
    errors.title = 'Title must be at least 3 characters long.';
  }

  if (!values.description || !values.description.trim()) {
    errors.description = 'Description is required.';
  }

  if (!values.dueDate || !values.dueDate.trim()) {
    errors.dueDate = 'Due date is required.';
  } else if (!isEditing && isPastDate(values.dueDate)) {
    errors.dueDate = 'Due date cannot be in the past for a new assignment.';
  } else if (
    isEditing &&
    values.dueDate !== originalDueDate &&
    isPastDate(values.dueDate)
  ) {
    errors.dueDate = 'Updated due date cannot be in the past.';
  }

  if (!values.driveLink || !values.driveLink.trim()) {
    errors.driveLink = 'Google Drive link is required.';
  } else if (!isValidUrl(values.driveLink)) {
    errors.driveLink = 'Enter a valid URL starting with https:// or http://.';
  }

  if (!Array.isArray(values.assignedStudentIds) || values.assignedStudentIds.length === 0) {
    errors.assignedStudentIds = 'Select at least one student to assign this work.';
  }

  return errors;
}
