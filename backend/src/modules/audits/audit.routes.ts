import { Router } from "express";
import { asyncHandler } from "../../utils/asyncHandler";
import { auditController } from "./audit.controller";

export const auditRoutes = Router();
auditRoutes.get("/", asyncHandler(auditController.list));
auditRoutes.post("/", asyncHandler(auditController.create));

