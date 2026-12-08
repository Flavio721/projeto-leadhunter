import { Request, Response } from "express";
import { companyService } from "./company.service";
import { AppError } from "../../utils/AppError";
import { importPdf } from "./pdf-import.service";

export const companyController = {
  list: async (_req: Request, res: Response) =>
    res.json(await companyService.list()),
  get: async (req: Request, res: Response) => {
    const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const company = await companyService.get(id);
    if (!company) throw new AppError("Empresa não encontrada", 404);
    return res.json(company);
  },
  importPdf: async (req: Request, res: Response) => {
    if (!req.file)
      throw new AppError("Envie um arquivo PDF para importar.", 400);
    const folderId =
      typeof req.body?.folderId === "string" && req.body.folderId
        ? req.body.folderId
        : undefined;
    const result = await importPdf(req.file.buffer, folderId);
    return res.status(201).json(result);
  },
  create: async (req: Request, res: Response) =>
    res.status(201).json(await companyService.create(req.body)),
};
