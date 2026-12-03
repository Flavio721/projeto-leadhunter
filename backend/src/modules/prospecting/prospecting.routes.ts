import { Router } from "express";
import { asyncHandler } from "../../utils/asyncHandler";
import { validate } from "../../middlewares/validate.middleware";
import { prospectingController } from "./prospecting.controller";
import { searchSchema } from "./prospecting.schema";

export const prospectingRoutes = Router();

// POST /api/prospecting/search recebe filtros e retorna resultados fictícios.
prospectingRoutes.post("/search", validate(searchSchema), asyncHandler(prospectingController.search));

// GET /api/prospecting/searches lista pesquisas desde que este servidor foi iniciado.
prospectingRoutes.get("/searches", asyncHandler(prospectingController.history));
