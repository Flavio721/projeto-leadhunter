import { Request, Response } from "express";
import { auditService } from "./audit.service";

export const auditController = {
  list: async (_req: Request, res: Response) =>
    res.json(await auditService.list()),
  create: async (req: Request, res: Response) =>
    res.status(201).json(await auditService.create(req.body)),
};
