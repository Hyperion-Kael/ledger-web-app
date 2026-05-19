export type Role = "user" | "admin";
export type UserStatus = "active" | "disabled";
export type TransactionType = "income" | "expense";

export type User = {
  id: string;
  email: string;
  name: string;
  role: Role;
  status: UserStatus;
  createdAt?: string;
  _count?: { transactions: number };
};

export type Transaction = {
  id: string;
  userId: string;
  type: TransactionType;
  amount: string | number;
  category: string;
  note?: string | null;
  date: string;
  createdAt: string;
  user?: Pick<User, "id" | "email" | "name">;
};

export type Category = {
  id: string;
  userId?: string | null;
  name: string;
  type: TransactionType;
  createdAt: string;
};

