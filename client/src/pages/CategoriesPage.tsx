import { FormEvent, useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { api } from "../lib/api";
import type { Category, TransactionType } from "../types";

export function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [name, setName] = useState("");
  const [type, setType] = useState<TransactionType>("expense");

  async function load() {
    const res = await api.get("/categories");
    setCategories(res.data.categories);
  }

  useEffect(() => {
    load();
  }, []);

  async function submit(e: FormEvent) {
    e.preventDefault();
    await api.post("/categories", { name, type });
    setName("");
    load();
  }

  async function remove(id: string) {
    await api.delete(`/categories/${id}`);
    load();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">分类管理</h1>
        <p className="text-sm text-slate-500">默认分类不可删除，自定义分类仅自己可见</p>
      </div>
      <form onSubmit={submit} className="panel grid gap-4 p-5 md:grid-cols-[1fr_180px_auto] md:items-end">
        <label className="text-sm font-semibold">分类名称<input required value={name} onChange={(e) => setName(e.target.value)} /></label>
        <label className="text-sm font-semibold">类型<select value={type} onChange={(e) => setType(e.target.value as TransactionType)}><option value="expense">支出</option><option value="income">收入</option></select></label>
        <button className="btn-primary"><Plus size={16} /> 添加</button>
      </form>
      <section className="grid gap-4 md:grid-cols-2">
        {(["expense", "income"] as TransactionType[]).map((group) => (
          <div className="panel p-5" key={group}>
            <h2 className="font-bold">{group === "expense" ? "支出分类" : "收入分类"}</h2>
            <div className="mt-4 space-y-2">
              {categories.filter((c) => c.type === group).map((c) => (
                <div className="flex items-center justify-between rounded-md border border-line px-3 py-2" key={c.id}>
                  <span>{c.name}</span>
                  {c.userId ? <button className="text-coral" onClick={() => remove(c.id)} title="删除"><Trash2 size={16} /></button> : <span className="text-xs text-slate-400">默认</span>}
                </div>
              ))}
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}

