import prisma from '../db.js';

export const findAllByBoard = (boardId) =>
  prisma.task.findMany({
    where: { boardId },
    orderBy: { createdAt: 'asc' },
  });

export const findById = (id) => prisma.task.findUnique({ where: { id } });

export const create = (data) => prisma.task.create({ data });

export const update = (id, data) =>
  prisma.task.update({ where: { id }, data });

export const remove = (id) => prisma.task.delete({ where: { id } });
