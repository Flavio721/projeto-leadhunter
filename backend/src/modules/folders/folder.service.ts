import { prisma } from "../../config/prisma";
import { AppError } from "../../utils/AppError";

export const folderService = {
  list: () =>
    prisma.companyFolder.findMany({
      include: { _count: { select: { companies: true } } },
      orderBy: { name: "asc" },
    }),
  create: (name: string, description?: string) =>
    prisma.companyFolder.create({
      data: { name: name.trim(), description: description?.trim() || null },
    }),
  update: async (id: string, name: string, description?: string) => {
    if (
      !(await prisma.companyFolder.findUnique({
        where: { id },
        select: { id: true },
      }))
    )
      throw new AppError("Pasta não encontrada.", 404);
    return prisma.companyFolder.update({
      where: { id },
      data: { name: name.trim(), description: description?.trim() || null },
    });
  },
  remove: async (id: string) => {
    if (
      !(await prisma.companyFolder.findUnique({
        where: { id },
        select: { id: true },
      }))
    )
      throw new AppError("Pasta não encontrada.", 404);
    return prisma.companyFolder.delete({ where: { id } });
  },
  assign: async (companyId: string, folderId: string | null) => {
    if (
      folderId &&
      !(await prisma.companyFolder.findUnique({
        where: { id: folderId },
        select: { id: true },
      }))
    )
      throw new AppError("Pasta não encontrada.", 404);
    if (
      !(await prisma.company.findUnique({
        where: { id: companyId },
        select: { id: true },
      }))
    )
      throw new AppError("Empresa não encontrada.", 404);
    return prisma.company.update({
      where: { id: companyId },
      data: { folderId },
    });
  },
};
