import dayjs from "dayjs";
import { LogOut } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { DATE_FORMATS } from "@/constants";

export function DashboardPage() {
  const { user, logout } = useAuth();
  const todayLabel = dayjs().format(DATE_FORMATS.VN_DATE);

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200 px-6 py-3 flex items-center justify-between">
        <div>
          <h1 className="text-base font-bold text-slate-900">
            Weekly Report Workspace
          </h1>
          <p className="text-xs text-slate-500">
            {user?.name || user?.username} (@{user?.username}) • Hôm nay:{" "}
            {todayLabel}
          </p>
        </div>

        <button
          type="button"
          onClick={logout}
          className="px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-100 text-slate-700 hover:bg-rose-50 hover:text-rose-700 inline-flex items-center gap-1.5 transition"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Đăng xuất</span>
        </button>
      </header>

      <main className="max-w-5xl mx-auto p-6">
        <div className="bg-white border border-slate-200 rounded-xl p-6 text-sm text-slate-600">
          Auth ở client đã sẵn sàng với React Hook Form + Zod + React Query +
          Axios interceptor + `cn` + `dayjs` + `lucide-react`. Sẵn sàng nối tiếp
          module công việc, lọc khoảng ngày và xuất file Word/Excel.
        </div>
      </main>
    </div>
  );
}
