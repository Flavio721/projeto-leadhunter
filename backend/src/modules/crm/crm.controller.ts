import { Request, Response } from "express";
import { crmService } from "./crm.service";
import { AppError } from "../../utils/AppError";

export const crmController = {
  list: async (_req: Request, res: Response) =>
    res.json(await crmService.listOpportunities()),
  moveDeal: async (req: Request, res: Response) => {
    const status = req.body?.status;
    const statuses = [
      "new",
      "first_contact",
      "responded",
      "meeting",
      "proposal",
      "negotiation",
      "won",
      "discarded",
    ];
    if (!statuses.includes(status))
      throw new AppError("Etapa comercial inválida.", 400);
    return res.json(
      await crmService.moveDeal(
        String(req.params.id),
        status,
        req.body?.estimatedValue,
      ),
    );
  },
};
