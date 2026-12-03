import { Request, Response } from "express";
import { dashboardService } from "./dashboard.service";

export const dashboardController = { summary: async (_req: Request, res: Response) => res.json(await dashboardService.summary()) };

