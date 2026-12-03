import { Request, Response } from "express";
import { companyService } from "./company.service";

export const companyController = {
  list: async (_req: Request, res: Response) => res.json(await companyService.list()),
  create: async (req: Request, res: Response) => res.status(201).json(await companyService.create(req.body)),
};

