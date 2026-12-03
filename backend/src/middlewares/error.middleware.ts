import { ErrorRequestHandler } from "express";
import { AppError } from "../utils/AppError";

export const errorMiddleware: ErrorRequestHandler = (error, _req, res, _next) => {
  const statusCode = error instanceof AppError ? error.statusCode : 500;
  const message = error instanceof Error ? error.message : "Erro interno do servidor";
  if (statusCode >= 500) console.error(error);
  res.status(statusCode).json({ error: { message } });
};

