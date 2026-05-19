import { Router } from "express";
import { Prisma, TransactionType, UserStatus } from "@prisma/client";
import { z } from "zod";
import { prisma } from "../lib/prisma.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

export const adminRouter = Router();
adminRouter.use(requireAuth, requireRole("admin"));

const userStatusSchema = z.object({
  status: z.nativeEnum(UserStatus)
});

function buildDateWhere(start?: string, end?: string) {
  const date: { gte?: Date; lte?: Date } = {};
  if (start) date.gte = new Date(`${start}T00:00:00.000Z`);
  if (end) date.lte = new Date(`${end}T23:59:59.999Z`);
  return Object.keys(date).length ? date : undefined;
}

adminRouter.get("/stats", async (_req, res) => {
  const [userCount, transactionCount, income, expense] = await Promise.all([
    prisma.user.count(),
    prisma.transaction.count(),
    prisma.transaction.aggregate({ where: { type: "income" }, _sum: { amount: true } }),
    prisma.transaction.aggregate({ where: { type: "expense" }, _sum: { amount: true } })
  ]);

  res.json({
    stats: {
      userCount,
      transactionCount,
      totalIncome: Number(income._sum.amount ?? 0),
      totalExpense: Number(expense._sum.amount ?? 0)
    }
  });
});

adminRouter.get("/users", async (_req, res) => {
  const users = await prisma.user.findMany({
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      status: true,
      createdAt: true,
      _count: { select: { transactions: true } }
    },
    orderBy: { createdAt: "desc" }
  });
  res.json({ users });
});

adminRouter.patch("/users/:id/status", async (req, res) => {
  const parsed = userStatusSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ message: "Invalid status" });
  if (req.params.id === req.user!.id && parsed.data.status === "disabled") {
    return res.status(400).json({ message: "Admin cannot disable self" });
  }
  const user = await prisma.user.update({
    where: { id: req.params.id },
    data: { status: parsed.data.status },
    select: { id: true, email: true, name: true, role: true, status: true, createdAt: true }
  });
  res.json({ user });
});

adminRouter.get("/transactions", async (req, res) => {
  const userId = req.query.userId as string | undefined;
  const type = req.query.type as TransactionType | undefined;
  const start = req.query.start as string | undefined;
  const end = req.query.end as string | undefined;

  const where: Prisma.TransactionWhereInput = {
    ...(userId ? { userId } : {}),
    ...(type ? { type } : {}),
    ...(buildDateWhere(start, end) ? { date: buildDateWhere(start, end) } : {})
  };

  const transactions = await prisma.transaction.findMany({
    where,
    include: { user: { select: { id: true, email: true, name: true } } },
    orderBy: { date: "desc" },
    take: 500
  });
  res.json({ transactions });
});

adminRouter.delete("/transactions/:id", async (req, res) => {
  await prisma.transaction.delete({ where: { id: req.params.id } });
  res.status(204).send();
});

