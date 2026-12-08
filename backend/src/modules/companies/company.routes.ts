import { Router } from "express";
import { asyncHandler } from "../../utils/asyncHandler";
import { validate } from "../../middlewares/validate.middleware";
import { companyController } from "./company.controller";
import { createCompanySchema } from "./company.schema";
import { pdfUpload } from "./pdf-upload";
import { folderController } from "../folders/folder.controller";

export const companyRoutes = Router();
companyRoutes.get("/", asyncHandler(companyController.list));
companyRoutes.patch("/:id/folder", asyncHandler(folderController.assign));
companyRoutes.get("/:id", asyncHandler(companyController.get));
companyRoutes.post("/import-pdf", pdfUpload.single("file"), asyncHandler(companyController.importPdf));
companyRoutes.post("/", validate(createCompanySchema), asyncHandler(companyController.create));

