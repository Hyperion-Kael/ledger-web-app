import { FormEvent, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError("");
    try {
      const role = await login(email, password);
      navigate(role === "admin" ? "/admin" : "/");
    } catch {
      setError("邮箱或密码不正确，或账号已被禁用。");
    }
  }

  return (
    <div className="grid min-h-screen place-items-center px-4">
      <form onSubmit={submit} className="panel w-full max-w-md p-6">
        <h1 className="text-2xl font-bold">登录 Ledger</h1>
        <p className="mt-1 text-sm text-slate-500">进入你的记账空间或管理员后台</p>
        <div className="mt-6 space-y-4">
          <label className="block text-sm font-semibold">邮箱<input className="mt-1" value={email} onChange={(e) => setEmail(e.target.value)} /></label>
          <label className="block text-sm font-semibold">密码<input className="mt-1" type="password" value={password} onChange={(e) => setPassword(e.target.value)} /></label>
          {error && <div className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>}
          <button className="btn-primary w-full">登录</button>
        </div>
        <div className="mt-4 text-center text-sm text-slate-500">
          没有账号？<Link className="font-semibold text-mint" to="/register">注册</Link>
        </div>
      </form>
    </div>
  );
}

