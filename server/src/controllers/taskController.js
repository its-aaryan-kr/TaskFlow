import * as boardModel from '../models/boardModel.js';
import * as taskModel from '../models/taskModel.js';
import { parseDueDate, validateTaskInput } from '../utils/validation.js';

const assertBoardAccess = async (boardId, userId) => {
  const board = await boardModel.findById(boardId);
  if (!board) {
    return { error: { status: 404, message: 'Board not found.' } };
  }
  if (board.ownerId !== userId) {
    return { error: { status: 403, message: 'Access denied. You do not own this board.' } };
  }
  return { board };
};

export const getTasks = async (req, res) => {
  const { boardId } = req.params;

  try {
    const access = await assertBoardAccess(boardId, req.user.userId);
    if (access.error) {
      return res.status(access.error.status).json({ error: access.error.message });
    }

    const tasks = await taskModel.findAllByBoard(boardId);
    return res.status(200).json(tasks);
  } catch (error) {
    console.error('getTasks error:', error);
    return res.status(500).json({ error: 'Failed to retrieve tasks.' });
  }
};

export const getTask = async (req, res) => {
  const { id } = req.params;

  try {
    const task = await taskModel.findById(id);

    if (!task) {
      return res.status(404).json({ error: 'Task not found.' });
    }

    if (task.ownerId !== req.user.userId) {
      return res.status(403).json({ error: 'Access denied. You do not own this task.' });
    }

    return res.status(200).json(task);
  } catch (error) {
    console.error('getTask error:', error);
    return res.status(500).json({ error: 'Failed to retrieve task.' });
  }
};

export const createTask = async (req, res) => {
  const { boardId } = req.params;
  const validation = validateTaskInput(req.body);
  if (!validation.valid) {
    return res.status(400).json({ error: validation.error });
  }

  const { title, description, status, priority, dueDate, estimatedEffort, aiReasoning } = req.body;

  try {
    const access = await assertBoardAccess(boardId, req.user.userId);
    if (access.error) {
      return res.status(access.error.status).json({ error: access.error.message });
    }

    const task = await taskModel.create({
      title: title.trim(),
      description: description?.trim() || null,
      status: status || 'todo',
      priority: priority || 'medium',
      dueDate: parseDueDate(dueDate),
      estimatedEffort: estimatedEffort || null,
      aiReasoning: aiReasoning || null,
      boardId,
      ownerId: req.user.userId,
    });

    return res.status(201).json(task);
  } catch (error) {
    console.error('createTask error:', error);
    return res.status(500).json({ error: 'Failed to create task.' });
  }
};

export const updateTask = async (req, res) => {
  const { id } = req.params;
  const validation = validateTaskInput(req.body, { requireTitle: false });
  if (!validation.valid) {
    return res.status(400).json({ error: validation.error });
  }

  const { title, description, status, priority, dueDate, estimatedEffort, aiReasoning } = req.body;

  try {
    const task = await taskModel.findById(id);

    if (!task) {
      return res.status(404).json({ error: 'Task not found.' });
    }

    if (task.ownerId !== req.user.userId) {
      return res.status(403).json({ error: 'Access denied. You do not own this task.' });
    }

    const updateData = {};
    if (title !== undefined) updateData.title = title.trim();
    if (description !== undefined) updateData.description = description?.trim() || null;
    if (status !== undefined) updateData.status = status;
    if (priority !== undefined) updateData.priority = priority;
    if (dueDate !== undefined) updateData.dueDate = parseDueDate(dueDate);
    if (estimatedEffort !== undefined) updateData.estimatedEffort = estimatedEffort || null;
    if (aiReasoning !== undefined) updateData.aiReasoning = aiReasoning || null;

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({ error: 'At least one field is required to update.' });
    }

    const updatedTask = await taskModel.update(id, updateData);
    return res.status(200).json(updatedTask);
  } catch (error) {
    console.error('updateTask error:', error);
    return res.status(500).json({ error: 'Failed to update task.' });
  }
};

export const deleteTask = async (req, res) => {
  const { id } = req.params;

  try {
    const task = await taskModel.findById(id);

    if (!task) {
      return res.status(404).json({ error: 'Task not found.' });
    }

    if (task.ownerId !== req.user.userId) {
      return res.status(403).json({ error: 'Access denied. You do not own this task.' });
    }

    await taskModel.remove(id);
    return res.status(200).json({ message: 'Task deleted successfully.' });
  } catch (error) {
    console.error('deleteTask error:', error);
    return res.status(500).json({ error: 'Failed to delete task.' });
  }
};
