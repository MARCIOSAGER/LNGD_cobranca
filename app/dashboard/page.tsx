import { db } from "@/lib/db";
import { formatCurrency, formatDate } from "@/lib/templates";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const [overdue, pending, paid, directors] = await Promise.all([
    db.invoice.findMany({ where: { status: "OVERDUE" }, include: { director: true }, orderBy: { dueDate: "asc" } }),
    db.invoice.findMany({ where: { status: "PENDING" }, include: { director: true }, orderBy: { dueDate: "asc" } }),
    db.invoice.findMany({ where: { status: "PAID" } }),
    db.director.count(),
  ]);

  const totalOwed = [...overdue, ...pending].reduce((s, i) => s + i.amount, 0);
  const overdueTotal = overdue.reduce((s, i) => s + i.amount, 0);
  const pendingTotal = pending.reduce((s, i) => s + i.amount, 0);
  const paidTotal = paid.reduce((s, i) => s + i.amount, 0);

  const stats = [
    { label: "Total em Aberto", value: formatCurrency(totalOwed), sub: `${overdue.length + pending.length} faturas`, color: "text-[var(--gold)]" },
    { label: "Vencidas", value: String(overdue.length), sub: formatCurrency(overdueTotal), color: "text-red-400" },
    { label: "A Vencer", value: String(pending.length), sub: formatCurrency(pendingTotal), color: "text-blue-400" },
    { label: "Pagas", value: String(paid.length), sub: formatCurrency(paidTotal), color: "text-green-400" },
  ];

  const urgent = [...overdue, ...pending].slice(0, 8);

  return (
    <>
      <div className="flex items-center justify-between mb-7">
        <div>
          <h2 className="font-display text-2xl font-bold">Dashboard</h2>
          <p className="text-sm text-[var(--text-sec)] mt-1">Visão geral das cobranças · {directors} diretores cadastrados</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4 mb-7">
        {stats.map((s) => (
          <div key={s.label} className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-5 hover:border-[var(--gold)]/30 transition-colors">
            <div className="text-[11px] text-[var(--text-muted)] uppercase tracking-wider mb-2">{s.label}</div>
            <div className={`text-2xl font-bold font-display ${s.color}`}>{s.value}</div>
            <div className="text-xs text-[var(--text-sec)] mt-1">{s.sub}</div>
          </div>
        ))}
      </div>

      {/* Urgent Table */}
      <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--border)]">
          <h3 className="font-semibold">⚠️ Faturas que Precisam de Atenção</h3>
          <Link href="/faturas" className="text-xs text-[var(--gold)] hover:text-[var(--gold-light)] transition-colors">
            Ver Todas →
          </Link>
        </div>
        <table className="w-full">
          <thead>
            <tr className="bg-[var(--surface)]">
              {["NF", "Diretor / Pista", "Itens", "Valor", "Vencimento", "Status", "Lembretes"].map((h) => (
                <th key={h} className="text-left px-6 py-3 text-[10px] uppercase tracking-wider text-[var(--text-muted)] font-medium border-b border-[var(--border)]">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {urgent.map((inv) => {
              const days = Math.ceil((inv.dueDate.getTime() - Date.now()) / 86400000);
              return (
                <tr key={inv.id} className="border-b border-[var(--border)] hover:bg-[#181c26] transition-colors">
                  <td className="px-6 py-3 text-sm font-medium">{inv.nfNumber}</td>
                  <td className="px-6 py-3 text-sm">
                    <div className="font-medium">{inv.director.name}</div>
                    <div className="text-xs text-[var(--text-muted)]">{inv.director.pista}</div>
                  </td>
                  <td className="px-6 py-3 text-sm text-[var(--text-sec)]">{inv.items}</td>
                  <td className="px-6 py-3 text-sm font-medium">{formatCurrency(inv.amount)}</td>
                  <td className="px-6 py-3 text-sm">
                    <div>{formatDate(inv.dueDate)}</div>
                    <div className={`text-xs ${days < 0 ? "text-red-400" : "text-amber-400"}`}>
                      {days < 0 ? `${Math.abs(days)}d atrasado` : days === 0 ? "Vence hoje" : `${days}d restantes`}
                    </div>
                  </td>
                  <td className="px-6 py-3">
                    <span className={`inline-flex px-2.5 py-1 rounded text-[11px] font-medium ${
                      inv.status === "OVERDUE" ? "bg-red-500/10 text-red-400" : "bg-amber-500/10 text-amber-400"
                    }`}>
                      {inv.status === "OVERDUE" ? "Vencida" : "Pendente"}
                    </span>
                  </td>
                  <td className="px-6 py-3 text-sm text-[var(--text-muted)]">{inv.reminders}x</td>
                </tr>
              );
            })}
            {urgent.length === 0 && (
              <tr>
                <td colSpan={7} className="px-6 py-12 text-center text-[var(--text-muted)]">
                  ✅ Nenhuma fatura urgente. Tudo em dia!
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
