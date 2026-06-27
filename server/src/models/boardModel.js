import prisma from '../db.js';

export const findAllByOwner = (ownerId) =>
  prisma.board.findMany({
    where: { ownerId },
    orderBy: { createdAt: 'desc' },
    include: { _count: { select: { tasks: true } } },
  });

export const findById = (id) => prisma.board.findUnique({ where: { id } });

export const create = ({ title, description, ownerId }) =>
  prisma.board.create({
    data: { title, description, ownerId },
  });

export const update = (id, data) =>
  prisma.board.update({ where: { id }, data });

export const remove = (id) => prisma.board.delete({ where: { id } });
