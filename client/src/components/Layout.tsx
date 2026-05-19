import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { BarChart3, Folder, LayoutDashboard, List, LogOut, Shield } from "lucide-react";
import clsx from "clsx";
import { useAuth } from "../context/AuthContext";

const links = [
  { to: "/", label: "首页", icon: LayoutDashboard },
  { to: "/transactions", label: "账单", icon: List },
  { to: "/categories", label: "分类", icon: Folder }
];

export function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const navLinks = user?.role === "admin" ? [...links, { to: "/admin", label: "管理", icon: Shield }] : links;

  return (
    <div className="min-h-screen">
      <header className="border-b border-line bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-md bg-mint text-white">
              <BarChart3 size={20} />
            </div>
            <div>
              <div className="text-lg font-bold">Ledger</div>
              <div className="text-xs text-slate-500">{user?.name} · {user?.role === "admin" ? "管理员" : "用户"}</div>
            </div>
          </div>
          <button
            className="btn-secondary"
            onClick={() => {
              logout();
              navigate("/login");
            }}
          >
            <LogOut size={16} /> 退出
          </button>
        </div>
      </header>
      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 md:grid-cols-[180px_1fr]">
        <nav className="flex gap-2 overflow-x-auto md:flex-col">
          {navLinks.map((link) => {
            const Icon = link.icon;
            return (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  clsx(
                    "flex min-w-fit items-center gap-2 rounded-md px-3 py-2 text-sm font-semibold",
                    isActive ? "bg-mint text-white" : "text-slate-600 hover:bg-white"
                  )
                }
              >
                <Icon size={16} /> {link.label}
              </NavLink>
            );
          })}
        </nav>
        <main>
          <Outlet />
        </main>
      </div>
    </div>
  );
}

