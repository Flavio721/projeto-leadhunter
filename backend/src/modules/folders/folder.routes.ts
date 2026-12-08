import { Router } from "express";
import { asyncHandler } from "../../utils/asyncHandler";
import { folderController } from "./folder.controller";

export const folderRoutes = Router();
folderRoutes.get("/", asyncHandler(folderController.list));
folderRoutes.post("/", asyncHandler(folderController.create));
folderRoutes.patch("/:id", asyncHandler(folderController.update));
folderRoutes.delete("/:id", asyncHandler(folderController.remove));
