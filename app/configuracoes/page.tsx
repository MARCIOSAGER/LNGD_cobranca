"use client";

export default function ConfiguracoesPage() {
  return (
    <>
      <div className="mb-7">
        <h2 className="font-display text-2xl font-bold">Configurações</h2>
        <p className="text-sm text-[var(--text-sec)] mt-1">Integrações e parâmetros do sistema</p>
      </div>

      <div className="grid grid-cols-2 gap-5">
        <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-5">
          <h3 className="font-semibold mb-4">🎙️ ElevenLabs</h3>
          <div className="space-y-3 text-sm">
            <div className="bg-[var(--surface)] rounded-lg p-4">
              <div className="text-[11px] text-[var(--text-muted)] uppercase tracking-wider mb-1">API Key</div>
              <code className="text-xs text-[var(--gold)] font-mono">ELEVENLABS_API_KEY</code>
              <p className="text-xs text-[var(--text-muted)] mt-2">Configure como variável de ambiente no Vercel.</p>
            </div>
            <div className="bg-[var(--surface)] rounded-lg p-4">
              <div className="text-[11px] text-[var(--text-muted)] uppercase tracking-wider mb-1">Voice ID</div>
              <code className="text-xs text-[var(--gold)] font-mono">ELEVENLABS_VOICE_ID</code>
              <p className="text-xs text-[var(--text-muted)] mt-2">ID da voz clonada do Pastor Esteban.</p>
            </div>
            <div className="bg-[var(--surface)] rounded-lg p-4">
              <div className="text-[11px] text-[var(--text-muted)] uppercase tracking-wider mb-1">Modelo</div>
              <code className="text-xs text-[var(--gold)] font-mono">eleven_multilingual_v2</code>
            </div>
            <a href="https://elevenlabs.io/voice-cloning" target="_blank" rel="noreferrer" className="block text-[var(--gold)] text-sm hover:text-[var(--gold-light)]">→ Clonar voz na ElevenLabs</a>
          </div>
        </div>

        <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-5">
          <h3 className="font-semibold mb-4">📱 Z-API (WhatsApp)</h3>
          <div className="space-y-3 text-sm">
            <div className="bg-[var(--surface)] rounded-lg p-4">
              <div className="text-[11px] text-[var(--text-muted)] uppercase tracking-wider mb-1">Instance ID</div>
              <code className="text-xs text-[var(--gold)] font-mono">ZAPI_INSTANCE_ID</code>
            </div>
            <div className="bg-[var(--surface)] rounded-lg p-4">
              <div className="text-[11px] text-[var(--text-muted)] uppercase tracking-wider mb-1">Token</div>
              <code className="text-xs text-[var(--gold)] font-mono">ZAPI_TOKEN</code>
            </div>
            <div className="bg-[var(--surface)] rounded-lg p-4">
              <div className="text-[11px] text-[var(--text-muted)] uppercase tracking-wider mb-1">Webhook URL</div>
              <code className="text-xs text-[var(--gold)] font-mono break-all">https://seu-dominio.vercel.app/api/webhooks</code>
              <p className="text-xs text-[var(--text-muted)] mt-2">Configure na Z-API para receber confirmações de leitura.</p>
            </div>
            <a href="https://developer.z-api.io" target="_blank" rel="noreferrer" className="block text-[var(--gold)] text-sm hover:text-[var(--gold-light)]">→ Documentação Z-API</a>
          </div>
        </div>
      </div>

      <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-5 mt-5">
        <h3 className="font-semibold mb-4">⏰ Cron Job — Cobrança Automática</h3>
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-[var(--surface)] rounded-lg p-4">
            <div className="text-[11px] text-[var(--text-muted)] uppercase tracking-wider mb-1">Horário</div>
            <div className="text-sm font-medium">17:00 BRT (20:00 UTC)</div>
          </div>
          <div className="bg-[var(--surface)] rounded-lg p-4">
            <div className="text-[11px] text-[var(--text-muted)] uppercase tracking-wider mb-1">Frequência</div>
            <div className="text-sm font-medium">Todos os dias</div>
          </div>
          <div className="bg-[var(--surface)] rounded-lg p-4">
            <div className="text-[11px] text-[var(--text-muted)] uppercase tracking-wider mb-1">Cron Expression</div>
            <code className="text-sm text-[var(--gold)] font-mono">0 20 * * *</code>
          </div>
        </div>
        <div className="bg-[var(--surface)] rounded-lg p-4 mt-4">
          <div className="text-[11px] text-[var(--text-muted)] uppercase tracking-wider mb-1">CRON_SECRET</div>
          <p className="text-xs text-[var(--text-sec)]">Variável de ambiente obrigatória no Vercel para autenticar o cron job.</p>
          <code className="text-xs text-[var(--gold)] font-mono block mt-2">openssl rand -hex 32</code>
        </div>
      </div>

      <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-5 mt-5">
        <h3 className="font-semibold mb-4">🔗 Links</h3>
        <div className="grid grid-cols-2 gap-3">
          {[
            ["ElevenLabs — Voice Cloning", "https://elevenlabs.io/voice-cloning"],
            ["ElevenLabs — API Reference", "https://elevenlabs.io/docs/api-reference/introduction"],
            ["Z-API — Enviar Áudio", "https://developer.z-api.io/message/send-message-audio"],
            ["Z-API — Webhooks", "https://developer.z-api.io/webhooks/introduction"],
            ["Vercel — Cron Jobs", "https://vercel.com/docs/cron-jobs"],
            ["Prisma — Docs", "https://www.prisma.io/docs"],
          ].map(([l, u]) => (
            <a key={u} href={u} target="_blank" rel="noreferrer" className="text-sm text-[var(--gold)] hover:text-[var(--gold-light)]">→ {l}</a>
          ))}
        </div>
      </div>
    </>
  );
}
