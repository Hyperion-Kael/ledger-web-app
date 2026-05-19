import { Router } from "express";
import { Prisma, TransactionType } from "@prisma/client";
import { z } from "zod";
import { prisma } from "../lib/prisma.js";
import { requireAuth } from "../middleware/auth.js";

export const transactionsRouter = Router();
transactionsRouter.use(requireAuth);

const transactionSchema = z.object({
  type: z.nativeEnum(TransactionType),
  amount: z.coerce.number().positive().max(999999999),
  category: z.string().min(1).max(40),
  note: z.string().max(200).optional().nullable(),
  date: z.coerce.date()
});

function monthRange(month?: string) {
  if (!month || !/^\d{4}-\d{2}$/.test(month)) return {};
  const start = new Date(`${month}-01T00:00:00.000Z`);
  const end = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + 1, 1));
  return { gte: start, lt: end };
}

transactionsRouter.get("/", async (req, res) => {
  const dateFilter = monthRange(req.query.month as string | undefined);
  const transactions = await prisma.transaction.findMany({
    where: { userId: req.user!.id, ...(Object.keys(dateFilter).length ? { date: dateFilter } : {}) },
    orderBy: { date: "desc" }
  });
  res.json({ transactions });
});

transactionsRouter.post("/", async (req, res) => {
  const parsed = transactionSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ message: "Invalid transaction data", errors: parsed.error.flatten() });

  const transaction = await prisma.transaction.create({
    data: {
      ...parsed.data,
      amount: new Prisma.Decimal(parsed.data.amount),
      note: parsed.data.note || null,
      userId: req.user!.id
    }
  });
  res.status(201).json({ transaction });
});

transactionsRouter.delete("/:id", async (req, res) => {
  const transaction = await prisma.transaction.findFirst({ where: { id: req.params.id, userId: req.user!.id } });
  if (!transaction) return res.status(404).json({ message: "Transaction not found" });
  await prisma.transaction.delete({ where: { id: transaction.id } });
  res.status(204).send();
});

transactionsRouter.get("/summary/monthly", async (req, res) => {
  const dateFilter = monthRange(req.query.month as string | undefined);
  const where = { userId: req.user!.id, ...(Object.keys(dateFilter).length ? { date: dateFilter } : {}) };
  const [income, expense, categoryRows, trendRows] = await Promise.all([
    prisma.transaction.aggregate({ where: { ...where, type: "income" }, _sum: { amount: true } }),
    prisma.transaction.aggregate({ where: { ...where, type: "expense" }, _sum: { amount: true } }),
    prisma.transaction.groupBy({
      by: ["category"],
      where: { ...where, type: "expense" },
      _sum: { amount: true },
      orderBy: { _sum: { amount: "desc" } }
    }),
    prisma.transaction.findMany({
      where: { userId: req.user!.id },
      select: { type: true, amount: true, date: true },
      orderBy: { date: "asc" }
    })
  ]);

  const monthlyTrend = new Map<string, { month: string; income: number; expense: number }>();
  for (const row of trendRows) {
    const key = row.date.toISOString().slice(0, 7);
    const current = monthlyTrend.get(key) ?? { month: key, income: 0, expense: 0 };
    current[row.type] += Number(row.amount);
    monthlyTrend.set(key, current);
  }

  const incomeTotal = Number(income._sum.amount ?? 0);
  const expenseTotal = Number(expense._sum.amount ?? 0);
  res.json({
    summary: { income: incomeTotal, expense: expenseTotal, balance: incomeTotal - expenseTotal },
    expenseByCategory: categoryRows.map((row) => ({ category: row.category, amount: Number(row._sum.amount ?? 0) })),
    monthlyTrend: Array.from(monthlyTrend.values()).slice(-12)
  });
});

