import { FormEvent, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError("");
    try {
      await register(name, email, password);
      navigate("/");
    } catch {
      setError("注册失败，请确认邮箱未被使用且密码不少于 8 位。");
    }
  }

  return (
    <div className="grid min-h-screen place-items-center px-4">
      <form onSubmit={submit} className="panel w-full max-w-md p-6">
        <h1 className="text-2xl font-bold">创建账号</h1>
        <div className="mt-6 space-y-4">
          <label className="block text-sm font-semibold">姓名<input className="mt-1" value={name} onChange={(e) => setName(e.target.value)} /></label>
          <label className="block text-sm font-semibold">邮箱<input className="mt-1" value={email} onChange={(e) => setEmail(e.target.value)} /></label>
          <label className="block text-sm font-semibold">密码<input className="mt-1" type="password" value={password} onChange={(e) => setPassword(e.target.value)} /></label>
          {error && <div className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>}
          <button className="btn-primary w-full">注册并进入</button>
        </div>
        <div className="mt-4 text-center text-sm text-slate-500">
          已有账号？<Link className="font-semibold text-mint" to="/login">登录</Link>
        </div>
      </form>
    </div>
  );
}

