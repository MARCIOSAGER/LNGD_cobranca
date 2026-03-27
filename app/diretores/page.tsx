"use client";

import { useState, useEffect } from "react";

interface Director { id: string; name: string; pista: string; phone: string; email: string; invoices?: any[]; _count?: any; }

export default function DiretoresPage() {
  const [directors, setDirectors] = useState<Director[]>([]);
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState<any>({});
  const [editId, setEditId] = useState<string | null>(null);

  const load = async () => {
    const res = await fetch("/api/directors").then(r => r.json());
    setDirectors(res.directors || []);
  };
  useEffect(() => { load(); }, []);

  const filtered = directors.filter(d => !search || [d.name, d.pista, d.phone].join(" ").toLowerCase().includes(search.toLowerCase()));
  const debt = (d: Director) => (d.invoices || []).reduce((s: number, i: any) => s + i.amount, 0);

  const openForm = (d?: Director) => {
    setForm(d ? { ...d } : { name: "", pista: "", phone: "", email: "" });
    setEditId(d?.id || null);
    setModal(true);
  };

  const save = async () => {
    if (!form.name) return;
    if (editId) {
      await fetch("/api/directors", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: editId, ...form }) });
    } else {
      await fetch("/api/directors", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
    }
    setModal(false); load();
  };

  const remove = async (id: string) => {
    await fetch(`/api/directors?id=${id}`, { method: "DELETE" }); load();
  };

  return (
    <>
      <div className="flex items-center justify-between mb-7">
        <div><h2 className="font-display text-2xl font-bold">Diretores de Pista</h2><p className="text-sm text-[var(--text-sec)] mt-1">Cadastro e contatos</p></div>
        <div className="flex gap-3 items-center">
          <div className="relative">
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar..." className="bg-[var(--bg)] border border-[var(--border)] text-[var(--text)] pl-9 pr-3 py-2 rounded-lg text-xs w-52 outline-none focus:border-[var(--gold)]/50" />
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs">🔍</span>
          </div>
          <button onClick={() => openForm()} className="flex items-center gap-2 px-4 py-2.5 bg-[var(--gold)] text-[#0a0c10] rounded-lg text-sm font-medium hover:bg-[var(--gold-light)]">+ Novo</button>
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        {filtered.map(d => (
          <div key={d.id} className="bg-[var(--surface)] border border-[var(--border)] rounded-lg px-5 py-3.5 flex items-center justify-between hover:border-[var(--gold)]/20 transition-colors">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[rgba(201,165,78,0.08)] text-[var(--gold)] flex items-center justify-center font-bold text-sm border border-[rgba(201,165,78,0.15)]">
                {d.name.split(" ").map(w => w[0]).join("").slice(0, 2)}
              </div>
              <div>
                <div className="font-medium text-sm">{d.name}</div>
                <div className="text-xs text-[var(--text-muted)]">{d.pista} · {d.phone} · {d.email || "—"}</div>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <div className={`text-sm font-semibold ${(d.invoices?.length || 0) > 0 ? "text-[var(--gold)]" : "text-green-400"}`}>
                  {(d.invoices?.length || 0) > 0 ? `${d.invoices!.length} NF pendente(s)` : "Em dia ✓"}
                </div>
                {debt(d) > 0 && <div className="text-xs text-[var(--text-muted)]">{debt(d).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}</div>}
              </div>
              <div className="flex gap-1">
                <a href={`https://wa.me/${d.phone.replace(/\D/g, "")}`} target="_blank" rel="noreferrer">
                  <button className="p-1.5 rounded border border-[var(--border)] text-[var(--text-sec)] hover:text-green-400 hover:border-green-400/30 text-xs">💬</button>
                </a>
                <button onClick={() => openForm(d)} className="p-1.5 rounded border border-[var(--border)] text-[var(--text-sec)] hover:text-[var(--gold)] hover:border-[var(--gold)]/30 text-xs">✏️</button>
                <button onClick={() => remove(d.id)} className="p-1.5 rounded border border-[var(--border)] text-[var(--text-sec)] hover:text-red-400 hover:border-red-400/30 text-xs">🗑</button>
              </div>
            </div>
          </div>
        ))}
        {filtered.length === 0 && <div className="text-center py-16 text-[var(--text-muted)]">Nenhum diretor cadastrado</div>}
      </div>

      {modal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50" onClick={() => setModal(false)}>
          <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-6 w-[480px]" onClick={e => e.stopPropagation()}>
            <h3 className="font-display text-lg mb-5">{editId ? "Editar" : "Novo Diretor"}</h3>
            <div className="grid grid-cols-2 gap-4">
              {[["Nome","name",""],["Pista","pista",""],["Telefone","phone","5511999999999"],["E-mail","email",""]].map(([l,k,p]) => (
                <div key={k} className="flex flex-col gap-1">
                  <label className="text-[11px] text-[var(--text-muted)] uppercase tracking-wider">{l}</label>
                  <input className="bg-[var(--bg)] border border-[var(--border)] text-[var(--text)] px-3 py-2 rounded-lg text-sm outline-none focus:border-[var(--gold)]/50" value={form[k]||""} onChange={e => setForm({...form,[k]:e.target.value})} placeholder={p as string} />
                </div>
              ))}
            </div>
            <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-[var(--border)]">
              <button onClick={() => setModal(false)} className="px-4 py-2 rounded-lg text-sm text-[var(--text-sec)] border border-[var(--border)]">Cancelar</button>
              <button onClick={save} className="px-4 py-2 rounded-lg text-sm bg-[var(--gold)] text-[#0a0c10] font-medium">Salvar</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
