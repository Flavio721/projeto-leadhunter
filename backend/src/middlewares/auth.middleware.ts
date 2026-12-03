import { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env";
import { AppError } from "../utils/AppError";

declare global {
  namespace Express {
    interface Request {
      userId?: string;
    }
  }
}

export function authMiddleware(req: Request, _res: Response, next: NextFunction) {
  const authorization = req.headers.authorization;
  if (!authorization?.startsWith("Bearer ")) return next(new AppError("Token de autenticação ausente", 401));

  try {
    const payload = jwt.verify(authorization.slice(7), env.JWT_SECRET);
    if (typeof payload === "string" || typeof payload.sub !== "string") {
      return next(new AppError("Token de autenticação inválido", 401));
    }
    req.userId = payload.sub;
    next();
  } catch {
    next(new AppError("Token de autenticação inválido ou expirado", 401));
  }
}

