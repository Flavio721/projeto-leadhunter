import { Router } from "express";
import { asyncHandler } from "../../utils/asyncHandler";
import { validate } from "../../middlewares/validate.middleware";
import { companyController } from "./company.controller";
import { createCompanySchema } from "./company.schema";
import { importSearchSchema } from "../prospecting/prospecting.schema";

export const companyRoutes = Router();
companyRoutes.get("/", asyncHandler(companyController.list));
companyRoutes.get("/:id", asyncHandler(companyController.get));
companyRoutes.post("/import", validate(importSearchSchema), asyncHandler(companyController.import));
companyRoutes.post("/", validate(createCompanySchema), asyncHandler(companyController.create));

