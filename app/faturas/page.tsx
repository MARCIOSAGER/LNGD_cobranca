"use client";

import { useState, useEffect } from "react";

interface Director { id: string; name: string; pista: string; }
interface Invoice {
  id: string; nfNumber: string; items: string; amount: number;
  issueDate: string; dueDate: string; status: string; reminders: number;
  directorId: string; director: Director;
}

export default function FaturasPage() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [directors, setDirectors] = useState<Director[]>([]);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState<any>({});
  const [editId, setEditId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    const [inv, dir] = await Promise.all([
      fetch("/api/invoices").then(r => r.json()),
      fetch("/api/directors").then(r => r.json()),
    ]);
    setInvoices(inv.invoices || []);
    setDirectors(dir.directors || []);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const filtered = invoices.filter(i => {
    if (filter !== "all" && i.status !== filter.toUpperCase()) return false;
    if (search) {
      const q = search.toLowerCase();
      return [i.nfNumber, i.items, i.director?.name, i.director?.pista].join(" ").toLowerCase().includes(q);
    }
    return true;
  });

  const openForm = (inv?: Invoice) => {
    if (inv) {
      setForm({ ...inv, amount: String(inv.amount), issueDate: inv.issueDate?.split("T")[0], dueDate: inv.dueDate?.split("T")[0] });
      setEditId(inv.id);
    } else {
      setForm({ nfNumber: "", directorId: directors[0]?.id || "", items: "", amount: "", issueDate: "", dueDate: "" });
      setEditId(null);
    }
    setModal(true);
  };

  const save = async () => {
    if (!form.nfNumber || !form.amount) return;
    if (editId) {
      await fetch("/api/invoices", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: editId, ...form, amount: parseFloat(form.amount) }),
      });
    } else {
      await fetch("/api/invoices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nfNumber: form.nfNumber, directorId: form.directorId,
          items: form.items, amount: parseFloat(form.amount),
          issueDate: form.issueDate, dueDate: form.dueDate,
        }),
      });
    }
    setModal(false);
    load();
  };

  const markPaid = async (id: string) => {
    await fetch("/api/invoices", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status: "PAID" }),
    });
    load();
  };

  const remove = async (id: string) => {
    await fetch(`/api/invoices?id=${id}`, { method: "DELETE" });
    load();
  };

  const fmt = (v: number) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  const fmtDate = (d: string) => d ? new Date(d).toLocaleDateString("pt-BR") : "—";

  return (
    <>
      <div className="flex items-center justify-between mb-7">
        <div>
          <h2 className="font-display text-2xl font-bold">Notas Fiscais</h2>
          <p className="text-sm text-[var(--text-sec)] mt-1">Gerenciamento de NFs do catálogo</p>
        </div>
        <button onClick={() => openForm()} className="flex items-center gap-2 px-4 py-2.5 bg-[var(--gold)] text-[#0a0c10] rounded-lg text-sm font-medium hover:bg-[var(--gold-light)] transition-colors">
          + Nova NF
        </button>
      </div>

      {/* Filters */}
      <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--border)]">
          <div className="flex gap-2">
            {[["all","Todas"],["overdue","Vencidas"],["pending","Pendentes"],["paid","Pagas"]].map(([k,l]) => (
              <button key={k} onClick={() => setFilter(k)} className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${filter===k ? "bg-[var(--gold)] text-[#0a0c10]" : "text-[var(--text-sec)] border border-[var(--border)] hover:border-[var(--gold)]/30 hover:text-[var(--gold)]"}`}>
                {l}
              </button>
            ))}
          </div>
          <div className="relative">
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar..." className="bg-[var(--bg)] border border-[var(--border)] text-[var(--text)] pl-9 pr-3 py-2 rounded-lg text-xs w-56 outline-none focus:border-[var(--gold)]/50" />
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] text-xs">🔍</span>
          </div>
        </div>

        <table className="w-full">
          <thead>
            <tr className="bg-[var(--surface)]">
              {["NF","Diretor","Itens","Valor","Emissão","Vencimento","Status","Ações"].map(h => (
                <th key={h} className="text-left px-6 py-3 text-[10px] uppercase tracking-wider text-[var(--text-muted)] font-medium border-b border-[var(--border)]">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={8} className="px-6 py-12 text-center text-[var(--text-muted)]">Carregando...</td></tr>
            ) : filtered.length === 0 ? (
              <tr><td colSpan={8} className="px-6 py-12 text-center text-[var(--text-muted)]">Nenhuma NF encontrada</td></tr>
            ) : filtered.map(inv => (
              <tr key={inv.id} className="border-b border-[var(--border)] hover:bg-[#181c26] transition-colors">
                <td className="px-6 py-3 text-sm font-medium">{inv.nfNumber}</td>
                <td className="px-6 py-3 text-sm">
                  <div className="font-medium">{inv.director?.name || "—"}</div>
                  <div className="text-xs text-[var(--text-muted)]">{inv.director?.pista}</div>
                </td>
                <td className="px-6 py-3 text-sm text-[var(--text-sec)]">{inv.items}</td>
                <td className="px-6 py-3 text-sm font-medium">{fmt(inv.amount)}</td>
                <td className="px-6 py-3 text-sm text-[var(--text-sec)]">{fmtDate(inv.issueDate)}</td>
                <td className="px-6 py-3 text-sm text-[var(--text-sec)]">{fmtDate(inv.dueDate)}</td>
                <td className="px-6 py-3">
                  <span className={`inline-flex px-2.5 py-1 rounded text-[11px] font-medium ${
                    inv.status === "OVERDUE" ? "bg-red-500/10 text-red-400" :
                    inv.status === "PENDING" ? "bg-amber-500/10 text-amber-400" :
                    "bg-green-500/10 text-green-400"
                  }`}>{inv.status === "OVERDUE" ? "Vencida" : inv.status === "PENDING" ? "Pendente" : "Paga"}</span>
                </td>
                <td className="px-6 py-3">
                  <div className="flex gap-1">
                    {inv.status !== "PAID" && (
                      <button onClick={() => markPaid(inv.id)} title="Pagar" className="p-1.5 rounded border border-[var(--border)] text-[var(--text-sec)] hover:text-green-400 hover:border-green-400/30 transition-colors text-xs">✓</button>
                    )}
                    <button onClick={() => openForm(inv)} title="Editar" className="p-1.5 rounded border border-[var(--border)] text-[var(--text-sec)] hover:text-[var(--gold)] hover:border-[var(--gold)]/30 transition-colors text-xs">✏️</button>
                    <button onClick={() => remove(inv.id)} title="Excluir" className="p-1.5 rounded border border-[var(--border)] text-[var(--text-sec)] hover:text-red-400 hover:border-red-400/30 transition-colors text-xs">🗑</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {modal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50" onClick={() => setModal(false)}>
          <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-6 w-[520px] max-w-[95vw]" onClick={e => e.stopPropagation()}>
            <h3 className="font-display text-lg mb-5">{editId ? "Editar NF" : "Nova Nota Fiscal"}</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1">
                <label className="text-[11px] text-[var(--text-muted)] uppercase tracking-wider">Número NF</label>
                <input className="bg-[var(--bg)] border border-[var(--border)] text-[var(--text)] px-3 py-2 rounded-lg text-sm outline-none focus:border-[var(--gold)]/50" value={form.nfNumber||""} onChange={e => setForm({...form, nfNumber: e.target.value})} placeholder="NF-2026-0000" />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-[11px] text-[var(--text-muted)] uppercase tracking-wider">Diretor</label>
                <select className="bg-[var(--bg)] border border-[var(--border)] text-[var(--text)] px-3 py-2 rounded-lg text-sm outline-none" value={form.directorId||""} onChange={e => setForm({...form, directorId: e.target.value})}>
                  {directors.map(d => <option key={d.id} value={d.id}>{d.name} — {d.pista}</option>)}
                </select>
              </div>
              <div className="flex flex-col gap-1 col-span-2">
                <label className="text-[11px] text-[var(--text-muted)] uppercase tracking-wider">Itens</label>
                <input className="bg-[var(--bg)] border border-[var(--border)] text-[var(--text)] px-3 py-2 rounded-lg text-sm outline-none focus:border-[var(--gold)]/50" value={form.items||""} onChange={e => setForm({...form, items: e.target.value})} />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-[11px] text-[var(--text-muted)] uppercase tracking-wider">Valor (R$)</label>
                <input type="number" step="0.01" className="bg-[var(--bg)] border border-[var(--border)] text-[var(--text)] px-3 py-2 rounded-lg text-sm outline-none focus:border-[var(--gold)]/50" value={form.amount||""} onChange={e => setForm({...form, amount: e.target.value})} />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-[11px] text-[var(--text-muted)] uppercase tracking-wider">Emissão</label>
                <input type="date" className="bg-[var(--bg)] border border-[var(--border)] text-[var(--text)] px-3 py-2 rounded-lg text-sm outline-none" value={form.issueDate||""} onChange={e => setForm({...form, issueDate: e.target.value})} />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-[11px] text-[var(--text-muted)] uppercase tracking-wider">Vencimento</label>
                <input type="date" className="bg-[var(--bg)] border border-[var(--border)] text-[var(--text)] px-3 py-2 rounded-lg text-sm outline-none" value={form.dueDate||""} onChange={e => setForm({...form, dueDate: e.target.value})} />
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-[var(--border)]">
              <button onClick={() => setModal(false)} className="px-4 py-2 rounded-lg text-sm text-[var(--text-sec)] border border-[var(--border)] hover:border-[var(--gold)]/30 transition-colors">Cancelar</button>
              <button onClick={save} className="px-4 py-2 rounded-lg text-sm bg-[var(--gold)] text-[#0a0c10] font-medium hover:bg-[var(--gold-light)] transition-colors">Salvar</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
