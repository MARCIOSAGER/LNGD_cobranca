import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

// POST /api/webhooks — Receber eventos do Z-API (leitura, resposta, etc.)
export async function POST(request: NextRequest) {
  const body = await request.json();

  // Z-API envia diferentes tipos de eventos
  // Exemplos: message_status, message_received
  console.log("[Webhook Z-API]", JSON.stringify(body, null, 2));

  // Atualizar status do log quando mensagem for lida
  if (body.status && body.messageId) {
    try {
      const log = await db.billingLog.findFirst({
        where: { zapiMsgId: body.messageId },
      });
      if (log) {
        // Status possíveis: sent, delivered, read
        const statusMap: Record<string, string> = {
          SENT: "sent",
          DELIVERED: "delivered",
          READ: "read",
          PLAYED: "read", // Para áudios
        };
        const newStatus = statusMap[body.status] || body.status;

        await db.billingLog.update({
          where: { id: log.id },
          data: { status: newStatus },
        });
      }
    } catch (err) {
      console.error("[Webhook] Erro ao atualizar status:", err);
    }
  }

  return NextResponse.json({ received: true });
}
