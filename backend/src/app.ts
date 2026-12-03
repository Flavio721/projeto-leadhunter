import cors from "cors";
import express from "express";
import { errorMiddleware } from "./middlewares/error.middleware";
import { auditRoutes } from "./modules/audits/audit.routes";
import { authRoutes } from "./modules/auth/auth.routes";
import { companyRoutes } from "./modules/companies/company.routes";
import { crmRoutes } from "./modules/crm/crm.routes";
import { dashboardRoutes } from "./modules/dashboard/dashboard.routes";
import { prospectingRoutes } from "./modules/prospecting/prospecting.routes";

export const app = express();
app.use(cors());
app.use(express.json());
app.get("/health", (_req, res) => res.json({ status: "ok" }));
app.use("/api/auth", authRoutes);
app.use("/api/companies", companyRoutes);
app.use("/api/audits", auditRoutes);
app.use("/api/crm", crmRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/prospecting", prospectingRoutes);
app.use(errorMiddleware);

