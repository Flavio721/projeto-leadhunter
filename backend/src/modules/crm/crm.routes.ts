import { Router } from "express";
import { asyncHandler } from "../../utils/asyncHandler";
import { crmController } from "./crm.controller";

export const crmRoutes = Router();
crmRoutes.get("/", asyncHandler(crmController.list));
crmRoutes.patch("/deals/:id", asyncHandler(crmController.moveDeal));

