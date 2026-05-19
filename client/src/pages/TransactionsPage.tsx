import { useEffect, useState } from "react";
import { api, currentMonth } from "../lib/api";
import type { Transaction } from "../types";
import { TransactionTable } from "./DashboardPage";

export function TransactionsPage() {
  const [month, setMonth] = useState(currentMonth());
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  async function load() {
    const res = await api.get(`/transactions?month=${month}`);
    setTransactions(res.data.transactions);
  }

  useEffect(() => {
    load();
  }, [month]);

  async function remove(id: string) {
    await api.delete(`/transactions/${id}`);
    load();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold">账单列表</h1>
          <p className="text-sm text-slate-500">按月份筛选并管理自己的记录</p>
        </div>
        <input className="max-w-[180px]" type="month" value={month} onChange={(e) => setMonth(e.target.value)} />
      </div>
      <section className="panel overflow-hidden">
        <TransactionTable transactions={transactions} onDelete={remove} />
      </section>
    </div>
  );
}

