import { useEffect, useState } from "react";
import { Cell, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { api, currentMonth, money } from "../lib/api";
import type { Transaction } from "../types";
import { TransactionForm } from "./TransactionForm";

type Summary = {
  summary: { income: number; expense: number; balance: number };
  expenseByCategory: { category: string; amount: number }[];
  monthlyTrend: { month: string; income: number; expense: number }[];
};

const colors = ["#0f8f72", "#c8553d", "#2f6690", "#d89d39", "#6b7280", "#6f5c99"];

export function DashboardPage() {
  const [month, setMonth] = useState(currentMonth());
  const [summary, setSummary] = useState<Summary | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  async function load() {
    const [summaryRes, listRes] = await Promise.all([
      api.get(`/transactions/summary/monthly?month=${month}`),
      api.get(`/transactions?month=${month}`)
    ]);
    setSummary(summaryRes.data);
    setTransactions(listRes.data.transactions);
  }

  useEffect(() => {
    load();
  }, [month]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold">个人记账首页</h1>
          <p className="text-sm text-slate-500">查看当月收支、趋势和最新账单</p>
        </div>
        <input className="max-w-[180px]" type="month" value={month} onChange={(e) => setMonth(e.target.value)} />
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Metric title="收入" value={money(summary?.summary.income ?? 0)} />
        <Metric title="支出" value={money(summary?.summary.expense ?? 0)} tone="expense" />
        <Metric title="结余" value={money(summary?.summary.balance ?? 0)} />
      </div>

      <div className="grid gap-6 lg:grid-cols-[380px_1fr]">
        <TransactionForm onCreated={load} />
        <section className="panel p-5">
          <h2 className="font-bold">月度趋势</h2>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={summary?.monthlyTrend ?? []}>
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip formatter={(v) => money(Number(v))} />
                <Line type="monotone" dataKey="income" stroke="#0f8f72" strokeWidth={2} name="收入" />
                <Line type="monotone" dataKey="expense" stroke="#c8553d" strokeWidth={2} name="支出" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="panel p-5">
          <h2 className="font-bold">支出分类占比</h2>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie dataKey="amount" data={summary?.expenseByCategory ?? []} nameKey="category" outerRadius={90} label>
                  {(summary?.expenseByCategory ?? []).map((_, index) => <Cell key={index} fill={colors[index % colors.length]} />)}
                </Pie>
                <Tooltip formatter={(v) => money(Number(v))} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </section>
        <section className="panel overflow-hidden">
          <div className="border-b border-line p-5">
            <h2 className="font-bold">本月账单</h2>
          </div>
          <TransactionTable transactions={transactions.slice(0, 8)} />
        </section>
      </div>
    </div>
  );
}

function Metric({ title, value, tone }: { title: string; value: string; tone?: "expense" }) {
  return (
    <div className="panel p-5">
      <div className="text-sm text-slate-500">{title}</div>
      <div className={tone === "expense" ? "mt-2 text-2xl font-bold text-coral" : "mt-2 text-2xl font-bold text-ink"}>{value}</div>
    </div>
  );
}

export function TransactionTable({ transactions, onDelete }: { transactions: Transaction[]; onDelete?: (id: string) => void }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="bg-slate-50 text-slate-500">
          <tr>
            <th className="px-4 py-3">日期</th>
            <th className="px-4 py-3">类型</th>
            <th className="px-4 py-3">分类</th>
            <th className="px-4 py-3">金额</th>
            <th className="px-4 py-3">备注</th>
            {onDelete && <th className="px-4 py-3">操作</th>}
          </tr>
        </thead>
        <tbody>
          {transactions.map((item) => (
            <tr key={item.id} className="border-t border-line">
              <td className="px-4 py-3">{item.date.slice(0, 10)}</td>
              <td className="px-4 py-3">{item.type === "income" ? "收入" : "支出"}</td>
              <td className="px-4 py-3">{item.category}</td>
              <td className={item.type === "income" ? "px-4 py-3 font-semibold text-mint" : "px-4 py-3 font-semibold text-coral"}>{money(item.amount)}</td>
              <td className="px-4 py-3 text-slate-500">{item.note || "-"}</td>
              {onDelete && <td className="px-4 py-3"><button className="btn-danger" onClick={() => onDelete(item.id)}>删除</button></td>}
            </tr>
          ))}
          {!transactions.length && (
            <tr>
              <td className="px-4 py-8 text-center text-slate-500" colSpan={onDelete ? 6 : 5}>暂无记录</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

