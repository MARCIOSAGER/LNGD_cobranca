"use client";

import { useState, useEffect, useRef } from "react";

export default function CobrancaPage() {
  const [directors, setDirectors] = useState<any[]>([]);
  const [invoices, setInvoices] = useState<any[]>([]);
  const [dirId, setDirId] = useState("");
  const [invId, setInvId] = useState("");
  const [template, setTemplate] = useState("lembrete_amigavel");
  const [generating, setGenerating] = useState(false);
  const [sending, setSending] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [msg, setMsg] = useState("");
  const [logs, setLogs] = useState<any[]>([]);
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    Promise.all([
      fetch("/api/directors").then(r => r.json()),
      fetch("/api/invoices?status=OVERDUE").then(r => r.json()),
      fetch("/api/invoices?status=PENDING").then(r => r.json()),
    ]).then(([d, o, p]) => {
      setDirectors(d.directors || []);
      setInvoices([...(o.invoices || []), ...(p.invoices || [])]);
    });
  }, []);

  const filteredInvs = invoices.filter(i => !dirId || i.directorId === dirId);

  // Generate audio
  const generate = async () => {
    if (!dirId || !invId) return;
    setGenerating(true); setAudioUrl(null); setMsg("");
    try {
      const res = await fetch("/api/elevenlabs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ invoiceId: invId, directorId: dirId, template }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Erro ao gerar áudio");
      }
      const msgText = decodeURIComponent(res.headers.get("X-Message-Text") || "");
      setMsg(msgText);
      const blob = await res.blob();
      setAudioUrl(URL.createObjectURL(blob));
    } catch (err: any) {
      setMsg("❌ " + err.message);
    }
    setGenerating(false);
  };

  // Send via Z-API
  const send = async (type: "audio" | "text") => {
    if (!dirId || !invId) return;
    setSending(true);
    try {
      const res = await fetch("/api/zapi", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ invoiceId: invId, directorId: dirId, template, type }),
      });
      const data = await res.json();
      if (data.success) setMsg(`✅ ${data.message}`);
      else throw new Error(data.error);
    } catch (err: any) {
      setMsg("❌ " + err.message);
    }
    setSending(false);
  };

  const templates = [
    { key: "lembrete_amigavel", name: "Lembrete Amigável", desc: "Tom pastoral acolhedor, primeiro contato" },
    { key: "segundo_lembrete", name: "Segundo Lembrete", desc: "Reforço gentil, segundo contato" },
    { key: "cobranca_urgente", name: "Cobrança Urgente", desc: "Tom firme, terceiro contato em diante" },
    { key: "agradecimento", name: "Agradecimento", desc: "Confirmar recebimento de pagamento" },
  ];

  return (
    <>
      <div className="mb-7">
        <h2 className="font-display text-2xl font-bold">Voz & Cobrança</h2>
        <p className="text-sm text-[var(--text-sec)] mt-1">ElevenLabs + Z-API WhatsApp</p>
      </div>

      <div className="grid grid-cols-2 gap-5">
        {/* Left: Generate */}
        <div className="space-y-4">
          <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-5">
            <h3 className="font-semibold mb-4 flex items-center gap-2">🎯 Gerar Cobrança</h3>

            <div className="space-y-3">
              <div>
                <label className="text-[11px] text-[var(--text-muted)] uppercase tracking-wider block mb-1">Diretor de Pista</label>
                <select value={dirId} onChange={e => setDirId(e.target.value)} className="w-full bg-[var(--bg)] border border-[var(--border)] text-[var(--text)] px-3 py-2 rounded-lg text-sm outline-none">
                  <option value="">Selecione...</option>
                  {directors.map(d => <option key={d.id} value={d.id}>{d.name} — {d.pista}</option>)}
                </select>
              </div>

              <div>
                <label className="text-[11px] text-[var(--text-muted)] uppercase tracking-wider block mb-1">Nota Fiscal</label>
                <select value={invId} onChange={e => setInvId(e.target.value)} className="w-full bg-[var(--bg)] border border-[var(--border)] text-[var(--text)] px-3 py-2 rounded-lg text-sm outline-none">
                  <option value="">Selecione...</option>
                  {filteredInvs.map(i => (
                    <option key={i.id} value={i.id}>{i.nfNumber} — {i.amount.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}</option>
                  ))}
                </select>
              </div>
            </div>

            {msg && (
              <div className={`mt-4 p-3 rounded-lg text-sm ${msg.startsWith("❌") ? "bg-red-500/10 text-red-400" : msg.startsWith("✅") ? "bg-green-500/10 text-green-400" : "bg-[var(--surface)] text-[var(--text-sec)] italic border border-[var(--border)]"}`}>
                {msg.startsWith("❌") || msg.startsWith("✅") ? msg : `🎙️ ${msg}`}
              </div>
            )}

            <div className="flex gap-2 mt-4 flex-wrap">
              <button onClick={generate} disabled={generating || !dirId || !invId}
                className="px-4 py-2.5 bg-[var(--gold)] text-[#0a0c10] rounded-lg text-sm font-medium hover:bg-[var(--gold-light)] disabled:opacity-40 transition-all">
                {generating ? "⏳ Gerando..." : "🎙️ Gerar Áudio"}
              </button>
              <button onClick={() => send("audio")} disabled={sending || !dirId || !invId}
                className="px-4 py-2.5 bg-green-500/10 text-green-400 border border-green-500/20 rounded-lg text-sm font-medium hover:bg-green-500/20 disabled:opacity-40 transition-all">
                {sending ? "⏳..." : "📤 Enviar Áudio"}
              </button>
              <button onClick={() => send("text")} disabled={sending || !dirId || !invId}
                className="px-4 py-2.5 border border-[var(--border)] text-[var(--text-sec)] rounded-lg text-sm hover:border-[var(--gold)]/30 hover:text-[var(--gold)] disabled:opacity-40 transition-all">
                💬 Enviar Texto
              </button>
            </div>

            {audioUrl && (
              <div className="mt-4 bg-[var(--surface)] border border-[var(--border)] rounded-lg p-3 flex items-center gap-3">
                <audio ref={audioRef} src={audioUrl}
                  onTimeUpdate={() => audioRef.current && setProgress((audioRef.current.currentTime / audioRef.current.duration) * 100)}
                  onEnded={() => { setPlaying(false); setProgress(0); }} />
                <button onClick={() => { if (playing) audioRef.current?.pause(); else audioRef.current?.play(); setPlaying(!playing); }}
                  className="w-9 h-9 rounded-full bg-[var(--gold)] text-[#0a0c10] flex items-center justify-center flex-shrink-0 hover:bg-[var(--gold-light)]">
                  {playing ? "⏸" : "▶"}
                </button>
                <div className="flex-1 h-1 bg-[var(--border)] rounded overflow-hidden">
                  <div className="h-full bg-[var(--gold)] rounded transition-all" style={{ width: `${progress}%` }} />
                </div>
                <a href={audioUrl} download={`cobranca-${Date.now()}.mp3`} className="text-[var(--gold)] text-sm">📥</a>
              </div>
            )}
          </div>
        </div>

        {/* Right: Templates */}
        <div className="space-y-4">
          <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-5">
            <h3 className="font-semibold mb-4">📋 Modelo de Mensagem</h3>
            <div className="space-y-2">
              {templates.map(t => (
                <div key={t.key} onClick={() => setTemplate(t.key)}
                  className={`p-3.5 rounded-lg border cursor-pointer transition-all ${template === t.key
                    ? "bg-[rgba(201,165,78,0.08)] border-[var(--gold)] text-[var(--gold)]"
                    : "bg-[var(--surface)] border-[var(--border)] text-[var(--text-sec)] hover:border-[var(--gold)]/20"
                  }`}>
                  <div className="font-medium text-sm">{t.name}</div>
                  <div className="text-xs mt-1 opacity-70">{t.desc}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-5">
            <h3 className="font-semibold mb-3 flex items-center gap-2 text-sm">⏰ Automação</h3>
            <div className="bg-[var(--surface)] rounded-lg p-4 text-sm text-[var(--text-sec)] space-y-2">
              <p>O sistema envia cobranças <strong className="text-[var(--gold)]">automaticamente às 17h</strong> (horário de Brasília) para todas as NFs vencidas no dia.</p>
              <p>O template é selecionado com base no número de lembretes já enviados: amigável → segundo lembrete → urgente.</p>
              <div className="mt-3 bg-[var(--bg)] rounded-lg p-3 font-mono text-xs text-[var(--gold)]">
                vercel.json → "schedule": "0 20 * * *"
                <br />20:00 UTC = 17:00 BRT
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Flow */}
      <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-6 mt-5">
        <h3 className="font-semibold mb-4">⚡ Fluxo Completo</h3>
        <div className="flex items-start justify-center gap-0">
          {[
            { e: "📊", t: "Importar", d: "Excel / API" },
            { e: "📋", t: "Selecionar", d: "Diretor + NF" },
            { e: "🎙️", t: "ElevenLabs", d: "Gerar áudio" },
            { e: "📱", t: "Z-API", d: "WhatsApp" },
            { e: "✅", t: "Confirmar", d: "Webhook" },
          ].map((s, i) => (
            <div key={i} className="text-center flex-1 relative min-w-[100px]">
              <div className="text-2xl mb-2">{s.e}</div>
              <div className="text-sm font-semibold">{s.t}</div>
              <div className="text-xs text-[var(--text-muted)]">{s.d}</div>
              {i < 4 && <div className="absolute right-[-8px] top-3 text-[var(--gold)]/50 text-lg">→</div>}
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
