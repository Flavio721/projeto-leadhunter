import { Router } from "express";
import { asyncHandler } from "../../utils/asyncHandler";
import { dashboardController } from "./dashboard.controller";

export const dashboardRoutes = Router();
dashboardRoutes.get("/summary", asyncHandler(dashboardController.summary));

