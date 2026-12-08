import { Request, Response } from "express";
import { AppError } from "../../utils/AppError";
import { folderService } from "./folder.service";

function payload(body: any) {
  if (
    typeof body?.name !== "string" ||
    !body.name.trim() ||
    body.name.trim().length > 80
  )
    throw new AppError("Informe um nome de pasta com até 80 caracteres.", 400);
  if (body.description != null && typeof body.description !== "string")
    throw new AppError("A descrição deve ser um texto.", 400);
  return {
    name: body.name,
    description: body.description as string | undefined,
  };
}
export const folderController = {
  list: async (_req: Request, res: Response) =>
    res.json(await folderService.list()),
  create: async (req: Request, res: Response) => {
    const p = payload(req.body);
    return res
      .status(201)
      .json(await folderService.create(p.name, p.description));
  },
  update: async (req: Request, res: Response) => {
    const p = payload(req.body);
    return res.json(
      await folderService.update(String(req.params.id), p.name, p.description),
    );
  },
  remove: async (req: Request, res: Response) => {
    await folderService.remove(String(req.params.id));
    return res.status(204).end();
  },
  assign: async (req: Request, res: Response) => {
    if (req.body?.folderId !== null && typeof req.body?.folderId !== "string")
      throw new AppError("Informe uma pasta válida.", 400);
    return res.json(
      await folderService.assign(String(req.params.id), req.body.folderId),
    );
  },
};
