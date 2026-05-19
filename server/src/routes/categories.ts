import { Router } from "express";
import { TransactionType } from "@prisma/client";
import { z } from "zod";
import { prisma } from "../lib/prisma.js";
import { requireAuth } from "../middleware/auth.js";

export const categoriesRouter = Router();
categoriesRouter.use(requireAuth);

const categorySchema = z.object({
  name: z.string().min(1).max(40),
  type: z.nativeEnum(TransactionType)
});

categoriesRouter.get("/", async (req, res) => {
  const type = req.query.type as TransactionType | undefined;
  const categories = await prisma.category.findMany({
    where: {
      ...(type ? { type } : {}),
      OR: [{ userId: null }, { userId: req.user!.id }]
    },
    orderBy: [{ type: "asc" }, { createdAt: "asc" }]
  });
  res.json({ categories });
});

categoriesRouter.post("/", async (req, res) => {
  const parsed = categorySchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ message: "Invalid category data", errors: parsed.error.flatten() });

  const category = await prisma.category.upsert({
    where: { userId_name_type: { userId: req.user!.id, name: parsed.data.name, type: parsed.data.type } },
    update: {},
    create: { ...parsed.data, userId: req.user!.id }
  });
  res.status(201).json({ category });
});

categoriesRouter.delete("/:id", async (req, res) => {
  const category = await prisma.category.findFirst({
    where: { id: req.params.id, userId: req.user!.id }
  });
  if (!category) return res.status(404).json({ message: "Category not found" });
  await prisma.category.delete({ where: { id: category.id } });
  res.status(204).send();
});

