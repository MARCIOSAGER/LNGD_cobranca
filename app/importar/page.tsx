"use client";

import { useState, useRef } from "react";

export default function ImportarPage() {
  const [tab, setTab] = useState<"excel" | "json" | "api">("excel");
  const [result, setResult] = useState<any>(null);
  const [uploading, setUploading] = useState(false);
  const [jsonInput, setJsonInput] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const uploadFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const formData = new FormData();
    formData.append("file", file);
    try {
      const res = await fetch("/api/import", { method: "POST", body: formData });
      const data = await res.json();
      setResult(data);
    } catch (err: any) {
      setResult({ error: err.message });
    }
    setUploading(false);
  };

  const importJson = async () => {
    try {
      const data = JSON.parse(jsonInput);
      const arr = Array.isArray(data) ? data : data.invoices || data.directors || [data];
      const isInv = arr[0]?.nf || arr[0]?.nfNumber || arr[0]?.nota_fiscal;
      const endpoint = isInv ? "/api/invoices" : "/api/directors";
      const body = isInv ? { invoices: arr } : { directors: arr };
      const res = await fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      setResult(await res.json());
    } catch (err: any) {
      setResult({ error: "JSON inválido: " + err.message });
    }
  };

  const downloadTemplate = (type: string) => {
    const csv = type === "invoices"
      ? "nf,diretor,itens,valor,emissao,vencimento,status\nNF-2026-0050,Carlos Mendes,Kit Catálogo,1500.00,2026-04-01,2026-04-30,pendente"
      : "nome,pista,telefone,email\nJoão Santos,Pista Central,5511999998888,joao@email.com";
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob(["\ufeff" + csv], { type: "text/csv" }));
    a.download = `modelo_${type}.csv`;
    a.click();
  };

  return (
    <>
      <div className="mb-7">
        <h2 className="font-display text-2xl font-bold">Importar Dados</h2>
        <p className="text-sm text-[var(--text-sec)] mt-1">Excel, CSV, JSON ou API REST</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-[var(--card)] border border-[var(--border)] rounded-lg p-1 mb-5">
        {([["excel", "📊 Excel / CSV"], ["json", "{ } JSON"], ["api", "🔌 API REST"]] as const).map(([k, l]) => (
          <button key={k} onClick={() => { setTab(k); setResult(null); }}
            className={`flex-1 py-2.5 text-center rounded-md text-sm font-medium transition-all ${tab === k ? "bg-[rgba(201,165,78,0.08)] text-[var(--gold)]" : "text-[var(--text-sec)] hover:text-[var(--text)]"}`}>
            {l}
          </button>
        ))}
      </div>

      {/* Excel */}
      {tab === "excel" && (
        <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-6">
          <div className="border-2 border-dashed border-[var(--border)] rounded-xl p-12 text-center cursor-pointer hover:border-[var(--gold)]/30 transition-colors" onClick={() => fileRef.current?.click()}>
            <input ref={fileRef} type="file" accept=".xlsx,.xls,.csv" onChange={uploadFile} className="hidden" />
            <div className="text-[var(--gold)] text-3xl mb-3 opacity-70">📤</div>
            <div className="text-base mb-1"><strong>Clique ou arraste</strong> sua planilha</div>
            <div className="text-xs text-[var(--text-muted)]">.xlsx, .xls, .csv — Máx 10MB</div>
            {uploading && <div className="text-[var(--gold)] mt-3">⏳ Processando...</div>}
          </div>
          <div className="flex gap-3 mt-5">
            <button onClick={() => downloadTemplate("invoices")} className="px-3 py-2 rounded-lg text-xs border border-[var(--border)] text-[var(--text-sec)] hover:text-[var(--gold)] hover:border-[var(--gold)]/30">📥 Modelo NFs (CSV)</button>
            <button onClick={() => downloadTemplate("directors")} className="px-3 py-2 rounded-lg text-xs border border-[var(--border)] text-[var(--text-sec)] hover:text-[var(--gold)] hover:border-[var(--gold)]/30">📥 Modelo Diretores (CSV)</button>
          </div>
          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-lg p-4 mt-5 text-xs text-[var(--text-sec)]">
            <strong className="text-[var(--text)]">Cabeçalhos aceitos NFs:</strong> nf, diretor, itens, valor, emissao, vencimento, status
            <br /><strong className="text-[var(--text)] mt-2 inline-block">Cabeçalhos Diretores:</strong> nome, pista, telefone, email
          </div>
        </div>
      )}

      {/* JSON */}
      {tab === "json" && (
        <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-6">
          <textarea value={jsonInput} onChange={e => setJsonInput(e.target.value)}
            className="w-full bg-[var(--bg)] border border-[var(--border)] text-[var(--text)] p-4 rounded-lg text-sm font-mono outline-none min-h-[200px] focus:border-[var(--gold)]/50"
            placeholder={`[\n  { "nf": "NF-2026-0050", "diretor": "Carlos", "itens": "Kit", "valor": 1500, "vencimento": "2026-04-30" }\n]`} />
          <button onClick={importJson} className="mt-3 px-4 py-2.5 bg-[var(--gold)] text-[#0a0c10] rounded-lg text-sm font-medium">Importar JSON</button>
        </div>
      )}

      {/* API Docs */}
      {tab === "api" && (
        <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-6 space-y-4">
          <h3 className="text-base font-semibold mb-2">Endpoints disponíveis</h3>
          {[
            { m: "POST", p: "/api/invoices", d: "Criar NF (individual ou batch com {invoices:[...]})" },
            { m: "POST", p: "/api/directors", d: "Criar Diretor (individual ou batch com {directors:[...]})" },
            { m: "POST", p: "/api/import", d: "Upload de planilha Excel/CSV (multipart/form-data)" },
            { m: "POST", p: "/api/zapi", d: "Enviar cobrança via WhatsApp (áudio ou texto)" },
            { m: "POST", p: "/api/elevenlabs", d: "Gerar áudio TTS com a voz do Pastor" },
            { m: "GET", p: "/api/invoices?status=OVERDUE", d: "Listar NFs com filtros" },
            { m: "GET", p: "/api/directors", d: "Listar todos os diretores" },
            { m: "PATCH", p: "/api/invoices", d: "Atualizar NF (body: {id, ...campos})" },
            { m: "DELETE", p: "/api/invoices?id=xxx", d: "Excluir NF" },
          ].map((e, i) => (
            <div key={i} className="flex items-center gap-3 bg-[var(--surface)] border border-[var(--border)] rounded-lg px-4 py-3">
              <span className={`text-[11px] font-bold px-2 py-0.5 rounded ${e.m === "POST" ? "bg-green-500/10 text-green-400" : e.m === "GET" ? "bg-blue-500/10 text-blue-400" : e.m === "PATCH" ? "bg-amber-500/10 text-amber-400" : "bg-red-500/10 text-red-400"}`}>{e.m}</span>
              <code className="text-xs text-[var(--gold)] font-mono">{e.p}</code>
              <span className="text-xs text-[var(--text-sec)] ml-auto">{e.d}</span>
            </div>
          ))}
          <div className="bg-[var(--surface)] rounded-lg p-4 mt-4">
            <strong className="text-sm">Autenticação:</strong>
            <code className="block mt-2 text-xs text-[var(--gold)] font-mono">Authorization: Bearer SEU_CRON_SECRET</code>
          </div>
        </div>
      )}

      {/* Result */}
      {result && (
        <div className={`mt-5 bg-[var(--card)] border rounded-xl p-5 ${result.error ? "border-red-500/30" : "border-green-500/30"}`}>
          <h4 className={`font-semibold mb-2 ${result.error ? "text-red-400" : "text-green-400"}`}>
            {result.error ? "❌ Erro" : `✅ ${result.imported || 0} registros importados`}
          </h4>
          <pre className="text-xs text-[var(--text-sec)] font-mono overflow-auto max-h-48">{JSON.stringify(result, null, 2)}</pre>
        </div>
      )}
    </>
  );
}
