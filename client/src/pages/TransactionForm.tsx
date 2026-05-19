import { FormEvent, useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { api } from "../lib/api";
import type { Category, TransactionType } from "../types";

export function TransactionForm({ onCreated }: { onCreated: () => void }) {
  const [type, setType] = useState<TransactionType>("expense");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("");
  const [note, setNote] = useState("");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [categories, setCategories] = useState<Category[]>([]);

  useEffect(() => {
    api.get(`/categories?type=${type}`).then((res) => {
      setCategories(res.data.categories);
      setCategory(res.data.categories[0]?.name ?? "");
    });
  }, [type]);

  async function submit(e: FormEvent) {
    e.preventDefault();
    await api.post("/transactions", { type, amount: Number(amount), category, note, date });
    setAmount("");
    setNote("");
    onCreated();
  }

  return (
    <form onSubmit={submit} className="panel p-5">
      <h2 className="font-bold">添加记录</h2>
      <div className="mt-4 grid gap-4">
        <div className="grid grid-cols-2 gap-2 rounded-md bg-slate-100 p-1">
          <button type="button" className={type === "expense" ? "rounded bg-white py-2 text-sm font-semibold shadow-sm" : "py-2 text-sm font-semibold text-slate-500"} onClick={() => setType("expense")}>支出</button>
          <button type="button" className={type === "income" ? "rounded bg-white py-2 text-sm font-semibold shadow-sm" : "py-2 text-sm font-semibold text-slate-500"} onClick={() => setType("income")}>收入</button>
        </div>
        <label className="text-sm font-semibold">金额<input required min="0.01" step="0.01" type="number" value={amount} onChange={(e) => setAmount(e.target.value)} /></label>
        <label className="text-sm font-semibold">分类<select value={category} onChange={(e) => setCategory(e.target.value)}>{categories.map((c) => <option key={c.id}>{c.name}</option>)}</select></label>
        <label className="text-sm font-semibold">日期<input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></label>
        <label className="text-sm font-semibold">备注<textarea rows={3} value={note} onChange={(e) => setNote(e.target.value)} /></label>
        <button className="btn-primary"><Plus size={16} /> 保存记录</button>
      </div>
    </form>
  );
}

