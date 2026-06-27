export const TASK_STATUSES = ['todo', 'in_progress', 'done'];
export const TASK_PRIORITIES = ['low', 'medium', 'high'];

export const isValidStatus = (status) => TASK_STATUSES.includes(status);
export const isValidPriority = (priority) => TASK_PRIORITIES.includes(priority);
