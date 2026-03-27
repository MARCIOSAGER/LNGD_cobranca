import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Legendários — Sistema de Cobrança",
  description: "Cobrança automática com voz IA do Pastor Esteban via WhatsApp",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
