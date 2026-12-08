import { Request, Response } from "express";
import { authService } from "./auth.service";

export const authController = {
  register: async (req: Request, res: Response) =>
    res.status(201).json(await authService.register(req.body)),
  login: async (req: Request, res: Response) =>
    res.json(await authService.login(req.body)),
};
