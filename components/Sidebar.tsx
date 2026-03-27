"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const nav = [
  { href: "/dashboard", icon: "📊", label: "Dashboard" },
  { href: "/faturas", icon: "📄", label: "Notas Fiscais" },
  { href: "/diretores", icon: "👥", label: "Diretores" },
  { href: "/importar", icon: "📥", label: "Importar Dados" },
  { href: "/cobranca", icon: "🎙️", label: "Voz & Cobrança" },
  { href: "/configuracoes", icon: "⚙️", label: "Configurações" },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-[250px] min-w-[250px] bg-[var(--card)] border-r border-[var(--border)] flex flex-col h-screen sticky top-0">
      {/* Logo */}
      <div className="px-5 py-6 border-b border-[var(--border)] flex items-center gap-3">
        <span className="text-2xl">⛪</span>
        <div>
          <h1 className="font-display text-lg font-bold text-[var(--gold)]">
            Legendários
          </h1>
          <span className="text-[10px] text-[var(--text-muted)] uppercase tracking-[2px]">
            Sistema de Cobrança
          </span>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-3 flex flex-col gap-0.5">
        {nav.map((n) => {
          const active = pathname.startsWith(n.href);
          return (
            <Link
              key={n.href}
              href={n.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-[13px] transition-all border border-transparent ${
                active
                  ? "bg-[rgba(201,165,78,0.08)] text-[var(--gold)] border-[rgba(201,165,78,0.12)] font-medium"
                  : "text-[var(--text-sec)] hover:bg-[var(--surface)] hover:text-[var(--text)]"
              }`}
            >
              <span className="text-base">{n.icon}</span>
              <span>{n.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="px-5 py-3 border-t border-[var(--border)] text-[10px] text-[var(--text-muted)]">
        v2.0 · ElevenLabs + Z-API
      </div>
    </aside>
  );
}
