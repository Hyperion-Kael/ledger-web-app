import bcrypt from "bcryptjs";
import { PrismaClient, Role, TransactionType } from "@prisma/client";

const prisma = new PrismaClient();

const defaultCategories = [
  { name: "餐饮", type: TransactionType.expense },
  { name: "交通", type: TransactionType.expense },
  { name: "购物", type: TransactionType.expense },
  { name: "生活", type: TransactionType.expense },
  { name: "其他", type: TransactionType.expense },
  { name: "工资", type: TransactionType.income },
  { name: "奖金", type: TransactionType.income },
  { name: "其他", type: TransactionType.income }
];

async function main() {
  for (const category of defaultCategories) {
    const exists = await prisma.category.findFirst({
      where: { userId: null, name: category.name, type: category.type }
    });
    if (!exists) await prisma.category.create({ data: category });
  }

  const email = process.env.ADMIN_EMAIL ?? "admin@example.com";
  const password = process.env.ADMIN_PASSWORD ?? "ChangeMe123!";
  const passwordHash = await bcrypt.hash(password, 12);

  await prisma.user.upsert({
    where: { email },
    update: { role: Role.admin, status: "active" },
    create: {
      email,
      passwordHash,
      name: process.env.ADMIN_NAME ?? "System Admin",
      role: Role.admin,
      status: "active"
    }
  });

  console.log(`Seed completed. Admin email: ${email}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
