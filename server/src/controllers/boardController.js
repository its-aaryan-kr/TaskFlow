import * as boardModel from '../models/boardModel.js';
import { validateBoardInput } from '../utils/validation.js';

export const getBoards = async (req, res) => {
  try {
    const boards = await boardModel.findAllByOwner(req.user.userId);
    return res.status(200).json(boards);
  } catch (error) {
    console.error('getBoards error:', error);
    return res.status(500).json({ error: 'Failed to retrieve boards.' });
  }
};

export const getBoard = async (req, res) => {
  const { id } = req.params;
  try {
    const board = await boardModel.findById(id);

    if (!board) {
      return res.status(404).json({ error: 'Board not found.' });
    }

    if (board.ownerId !== req.user.userId) {
      return res.status(403).json({ error: 'Access denied. You do not own this board.' });
    }

    return res.status(200).json(board);
  } catch (error) {
    console.error('getBoard error:', error);
    return res.status(500).json({ error: 'Failed to retrieve board.' });
  }
};

export const createBoard = async (req, res) => {
  const validation = validateBoardInput(req.body);
  if (!validation.valid) {
    return res.status(400).json({ error: validation.error });
  }

  const { title, description } = req.body;

  try {
    const board = await boardModel.create({
      title: title.trim(),
      description: description?.trim() || null,
      ownerId: req.user.userId,
    });
    return res.status(201).json(board);
  } catch (error) {
    console.error('createBoard error:', error);
    return res.status(500).json({ error: 'Failed to create board.' });
  }
};

export const updateBoard = async (req, res) => {
  const { id } = req.params;
  const { title, description } = req.body;

  const validation = validateBoardInput(req.body, { requireTitle: false });
  if (!validation.valid) {
    return res.status(400).json({ error: validation.error });
  }

  if (title === undefined && description === undefined) {
    return res.status(400).json({ error: 'At least one field (title or description) is required to update.' });
  }

  try {
    const board = await boardModel.findById(id);

    if (!board) {
      return res.status(404).json({ error: 'Board not found.' });
    }

    if (board.ownerId !== req.user.userId) {
      return res.status(403).json({ error: 'Access denied. You do not own this board.' });
    }

    const updateData = {};
    if (title !== undefined) updateData.title = title.trim();
    if (description !== undefined) updateData.description = description?.trim() || null;

    const updatedBoard = await boardModel.update(id, updateData);
    return res.status(200).json(updatedBoard);
  } catch (error) {
    console.error('updateBoard error:', error);
    return res.status(500).json({ error: 'Failed to update board.' });
  }
};

export const deleteBoard = async (req, res) => {
  const { id } = req.params;

  try {
    const board = await boardModel.findById(id);

    if (!board) {
      return res.status(404).json({ error: 'Board not found.' });
    }

    if (board.ownerId !== req.user.userId) {
      return res.status(403).json({ error: 'Access denied. You do not own this board.' });
    }

    await boardModel.remove(id);
    return res.status(200).json({ message: 'Board deleted successfully.' });
  } catch (error) {
    console.error('deleteBoard error:', error);
    return res.status(500).json({ error: 'Failed to delete board.' });
  }
};
