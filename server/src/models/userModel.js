import prisma from '../db.js';

export const findByEmail = (email) =>
  prisma.user.findUnique({ where: { email: email.toLowerCase() } });

export const findById = (id) =>
  prisma.user.findUnique({
    where: { id },
    select: { id: true, name: true, email: true },
  });

export const create = ({ name, email, passwordHash }) =>
  prisma.user.create({
    data: { name, email: email.toLowerCase(), passwordHash },
  });
