import { Request, Response } from "express";
import { prospectingService } from "./prospecting.service";
import type { SearchInput } from "./prospecting.schema";

export const prospectingController = {
  search: async (req: Request, res: Response) => {
    // O middleware validate já verificou o body antes de chamar este controller.
    const result = await prospectingService.search(req.body as SearchInput);
    return res.json(result);
  },

  history: async (_req: Request, res: Response) => res.json(prospectingService.history()),
};
