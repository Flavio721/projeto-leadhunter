import { ErrorRequestHandler } from "express";
import multer from "multer";
import { AppError } from "../utils/AppError";

export const errorMiddleware: ErrorRequestHandler = (error, _req, res, _next) => {
  const isMulterError = error instanceof multer.MulterError;
  const statusCode = error instanceof AppError ? error.statusCode : isMulterError ? (error.code === "LIMIT_FILE_SIZE" ? 413 : 400) : 500;
  const message = isMulterError
    ? error.code === "LIMIT_FILE_SIZE" ? "O PDF pode ter no máximo 10 MB." : "Envie apenas um arquivo PDF."
    : error instanceof Error ? error.message : "Erro interno do servidor";
  if (statusCode >= 500) console.error(error);
  res.status(statusCode).json({ error: { message } });
};

