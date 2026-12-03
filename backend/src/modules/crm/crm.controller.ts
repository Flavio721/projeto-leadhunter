import { Request, Response } from "express";
import { crmService } from "./crm.service";

export const crmController = { list: async (_req: Request, res: Response) => res.json(await crmService.listOpportunities()) };

