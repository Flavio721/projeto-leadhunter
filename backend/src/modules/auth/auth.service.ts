import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { env } from "../../config/env";
import { prisma } from "../../config/prisma";
import { AppError } from "../../utils/AppError";

export const authService = {
  async register(input: { name: string; email: string; password: string }) {
    const exists = await prisma.user.findUnique({
      where: { email: input.email },
    });
    if (exists) throw new AppError("E-mail já cadastrado", 409);
    const user = await prisma.user.create({
      data: {
        name: input.name,
        email: input.email,
        passwordHash: await bcrypt.hash(input.password, 10),
      },
    });
    return { id: user.id, name: user.name, email: user.email };
  },
  async login(input: { email: string; password: string }) {
    const user = await prisma.user.findUnique({
      where: { email: input.email },
    });
    if (!user || !(await bcrypt.compare(input.password, user.passwordHash)))
      throw new AppError("Credenciais inválidas", 401);
    return {
      token: jwt.sign({ sub: user.id }, env.JWT_SECRET, { expiresIn: "1d" }),
      user: { id: user.id, name: user.name, email: user.email },
    };
  },
};
