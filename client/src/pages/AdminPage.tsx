import { useEffect, useMemo, useState } from "react";
import { api, money } from "../lib/api";
import type { Transaction, TransactionType, User, UserStatus } from "../types";

type Stats = {
  userCount: number;
  transactionCount: number;
  totalIncome: number;
  totalExpense: number;
};

export function AdminPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [filters, setFilters] = useState({ userId: "", type: "", start: "", end: "" });

  const query = useMemo(() => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => value && params.set(key, value));
    return params.toString();
  }, [filters]);

  async function loadBase() {
    const [statsRes, usersRes] = await Promise.all([api.get("/admin/stats"), api.get("/admin/users")]);
    setStats(statsRes.data.stats);
    setUsers(usersRes.data.users);
  }

  async function loadTransactions() {
    const res = await api.get(`/admin/transactions${query ? `?${query}` : ""}`);
    setTransactions(res.data.transactions);
  }

  useEffect(() => {
    loadBase();
  }, []);

  useEffect(() => {
    loadTransactions();
  }, [query]);

  async function setStatus(id: string, status: UserStatus) {
    await api.patch(`/admin/users/${id}/status`, { status });
    loadBase();
  }

  async function removeTransaction(id: string) {
    await api.delete(`/admin/transactions/${id}`);
    loadTransactions();
    loadBase();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">管理员后台</h1>
        <p className="text-sm text-slate-500">查看全站用户、账单和数据库统计</p>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Metric title="用户数" value={stats?.userCount ?? 0} />
        <Metric title="记录数" value={stats?.transactionCount ?? 0} />
        <Metric title="总收入" value={money(stats?.totalIncome ?? 0)} />
        <Metric title="总支出" value={money(stats?.totalExpense ?? 0)} />
      </div>

      <section className="panel overflow-hidden">
        <div className="border-b border-line p-5">
          <h2 className="font-bold">用户管理</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500"><tr><th className="px-4 py-3">用户</th><th className="px-4 py-3">角色</th><th className="px-4 py-3">状态</th><th className="px-4 py-3">记录数</th><th className="px-4 py-3">操作</th></tr></thead>
            <tbody>
              {users.map((user) => (
                <tr className="border-t border-line" key={user.id}>
                  <td className="px-4 py-3"><div className="font-semibold">{user.name}</div><div className="text-slate-500">{user.email}</div></td>
                  <td className="px-4 py-3">{user.role}</td>
                  <td className="px-4 py-3">{user.status === "active" ? "启用" : "禁用"}</td>
                  <td className="px-4 py-3">{user._count?.transactions ?? 0}</td>
                  <td className="px-4 py-3">
                    {user.status === "active" ? (
                      <button className="btn-danger" onClick={() => setStatus(user.id, "disabled")}>禁用</button>
                    ) : (
                      <button className="btn-primary" onClick={() => setStatus(user.id, "active")}>启用</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="panel overflow-hidden">
        <div className="border-b border-line p-5">
          <h2 className="font-bold">全站账单</h2>
          <div className="mt-4 grid gap-3 md:grid-cols-4">
            <select value={filters.userId} onChange={(e) => setFilters((f) => ({ ...f, userId: e.target.value }))}>
              <option value="">全部用户</option>
              {users.map((u) => <option key={u.id} value={u.id}>{u.email}</option>)}
            </select>
            <select value={filters.type} onChange={(e) => setFilters((f) => ({ ...f, type: e.target.value as TransactionType | "" }))}>
              <option value="">全部类型</option>
              <option value="income">收入</option>
              <option value="expense">支出</option>
            </select>
            <input type="date" value={filters.start} onChange={(e) => setFilters((f) => ({ ...f, start: e.target.value }))} />
            <input type="date" value={filters.end} onChange={(e) => setFilters((f) => ({ ...f, end: e.target.value }))} />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500"><tr><th className="px-4 py-3">用户</th><th className="px-4 py-3">日期</th><th className="px-4 py-3">类型</th><th className="px-4 py-3">分类</th><th className="px-4 py-3">金额</th><th className="px-4 py-3">备注</th><th className="px-4 py-3">操作</th></tr></thead>
            <tbody>
              {transactions.map((item) => (
                <tr className="border-t border-line" key={item.id}>
                  <td className="px-4 py-3">{item.user?.email}</td>
                  <td className="px-4 py-3">{item.date.slice(0, 10)}</td>
                  <td className="px-4 py-3">{item.type === "income" ? "收入" : "支出"}</td>
                  <td className="px-4 py-3">{item.category}</td>
                  <td className="px-4 py-3">{money(item.amount)}</td>
                  <td className="px-4 py-3 text-slate-500">{item.note || "-"}</td>
                  <td className="px-4 py-3"><button className="btn-danger" onClick={() => removeTransaction(item.id)}>删除</button></td>
                </tr>
              ))}
              {!transactions.length && <tr><td className="px-4 py-8 text-center text-slate-500" colSpan={7}>暂无记录</td></tr>}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

function Metric({ title, value }: { title: string; value: string | number }) {
  return (
    <div className="panel p-5">
      <div className="text-sm text-slate-500">{title}</div>
      <div className="mt-2 text-2xl font-bold">{value}</div>
    </div>
  );
}

