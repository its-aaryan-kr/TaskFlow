import { isValidPriority, isValidStatus, TASK_PRIORITIES, TASK_STATUSES } from '../models/constants.js';

export const validateRegisterInput = ({ name, email, password }) => {
  if (!name?.trim() || !email?.trim() || !password) {
    return { valid: false, error: 'All fields are required.' };
  }
  if (password.length < 6) {
    return { valid: false, error: 'Password must be at least 6 characters long.' };
  }
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(email.trim())) {
    return { valid: false, error: 'A valid email address is required.' };
  }
  return { valid: true };
};

export const validateLoginInput = ({ email, password }) => {
  if (!email?.trim() || !password) {
    return { valid: false, error: 'Email and password are required.' };
  }
  return { valid: true };
};

export const validateBoardInput = ({ title, description }, { requireTitle = true } = {}) => {
  if (requireTitle && !title?.trim()) {
    return { valid: false, error: 'Board title is required.' };
  }
  if (title !== undefined && title !== null && !String(title).trim()) {
    return { valid: false, error: 'Board title cannot be empty.' };
  }
  if (description !== undefined && description !== null && String(description).length > 500) {
    return { valid: false, error: 'Board description must be 500 characters or fewer.' };
  }
  return { valid: true };
};

export const validateTaskInput = (body, { requireTitle = true } = {}) => {
  const { title, status, priority, dueDate } = body;

  if (requireTitle && !title?.trim()) {
    return { valid: false, error: 'Task title is required.' };
  }
  if (title !== undefined && title !== null && !String(title).trim()) {
    return { valid: false, error: 'Task title cannot be empty.' };
  }

  if (status !== undefined && !isValidStatus(status)) {
    return {
      valid: false,
      error: `Invalid status. Must be one of: ${TASK_STATUSES.join(', ')}`,
    };
  }

  if (priority !== undefined && !isValidPriority(priority)) {
    return {
      valid: false,
      error: `Invalid priority. Must be one of: ${TASK_PRIORITIES.join(', ')}`,
    };
  }

  if (dueDate !== undefined && dueDate !== null && dueDate !== '') {
    const parsed = new Date(dueDate);
    if (Number.isNaN(parsed.getTime())) {
      return { valid: false, error: 'Invalid dueDate. Provide a valid ISO date string.' };
    }
  }

  return { valid: true };
};

export const parseDueDate = (dueDate) => {
  if (dueDate === undefined) return undefined;
  if (dueDate === null || dueDate === '') return null;
  return new Date(dueDate);
};
