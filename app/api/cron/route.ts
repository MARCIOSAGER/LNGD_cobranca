import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { generateSpeech } from "@/lib/elevenlabs";
import { sendAudioMessage, sendTextMessage } from "@/lib/zapi";
import { buildMessage, formatCurrency, formatDate, selectTemplate } from "@/lib/templates";

// ─── CRON JOB: Cobrança Automática ──────────────────────────────
// Roda todos os dias às 17h (horário de Brasília)
// Configurado em vercel.json: "0 20 * * *" (20h UTC = 17h BRT)

export async function GET(request: NextRequest) {
  // Verificar autenticação do cron (Vercel envia CRON_SECRET)
  const authHeader = request.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  try {
    // 1. Buscar NFs vencidas hoje ou já vencidas (sem pagamento)
    const invoices = await db.invoice.findMany({
      where: {
        status: { in: ["PENDING", "OVERDUE"] },
        dueDate: { lte: tomorrow },
      },
      include: { director: true },
    });

    if (invoices.length === 0) {
      return NextResponse.json({
        success: true,
        message: "Nenhuma fatura para cobrar hoje",
        processed: 0,
      });
    }

    // 2. Verificar se já não enviou cobrança hoje para evitar spam
    const todayLogs = await db.billingLog.findMany({
      where: {
        createdAt: { gte: today },
        type: { in: ["AUTO_AUDIO", "AUTO_TEXT"] },
      },
      select: { invoiceId: true },
    });
    const alreadySent = new Set(todayLogs.map((l) => l.invoiceId));

    const results = [];

    for (const invoice of invoices) {
      // Pular se já enviou hoje
      if (alreadySent.has(invoice.id)) {
        results.push({ nf: invoice.nfNumber, status: "skipped", reason: "já enviado hoje" });
        continue;
      }

      try {
        // 3. Selecionar template baseado no número de lembretes
        const templateKey = selectTemplate(invoice.reminders);

        // 4. Montar mensagem personalizada
        const message = buildMessage(templateKey, {
          nome: invoice.director.name,
          nf: invoice.nfNumber,
          valor: formatCurrency(invoice.amount),
          itens: invoice.items,
          vencimento: formatDate(invoice.dueDate),
          pista: invoice.director.pista,
        });

        let zapiResult: any = null;
        let logType: "AUTO_AUDIO" | "AUTO_TEXT" = "AUTO_TEXT";

        // 5. Gerar áudio com ElevenLabs (se configurado)
        if (process.env.ELEVENLABS_API_KEY && process.env.ELEVENLABS_VOICE_ID) {
          try {
            const audioBuffer = await generateSpeech(message);
            const audioBase64 = `data:audio/mpeg;base64,${audioBuffer.toString("base64")}`;

            // 6. Enviar áudio via Z-API
            zapiResult = await sendAudioMessage(invoice.director.phone, audioBase64);
            logType = "AUTO_AUDIO";
          } catch (audioError) {
            // Fallback: enviar como texto se o áudio falhar
            console.error(`Erro ao gerar áudio para ${invoice.nfNumber}:`, audioError);
            zapiResult = await sendTextMessage(invoice.director.phone, message);
            logType = "AUTO_TEXT";
          }
        } else {
          // Sem ElevenLabs configurado: enviar só texto
          zapiResult = await sendTextMessage(invoice.director.phone, message);
        }

        // 7. Registrar no log
        await db.billingLog.create({
          data: {
            type: logType,
            channel: "whatsapp",
            template: templateKey,
            message,
            status: "sent",
            zapiMsgId: zapiResult?.messageId || zapiResult?.id || null,
            directorId: invoice.directorId,
            invoiceId: invoice.id,
          },
        });

        // 8. Incrementar contador de lembretes e atualizar status
        await db.invoice.update({
          where: { id: invoice.id },
          data: {
            reminders: { increment: 1 },
            status: "OVERDUE",
          },
        });

        results.push({
          nf: invoice.nfNumber,
          director: invoice.director.name,
          type: logType,
          status: "sent",
        });
      } catch (invoiceError: any) {
        results.push({
          nf: invoice.nfNumber,
          status: "error",
          error: invoiceError.message,
        });
      }
    }

    return NextResponse.json({
      success: true,
      timestamp: new Date().toISOString(),
      total: invoices.length,
      processed: results.filter((r) => r.status === "sent").length,
      skipped: results.filter((r) => r.status === "skipped").length,
      errors: results.filter((r) => r.status === "error").length,
      details: results,
    });
  } catch (error: any) {
    console.error("Erro no cron de cobrança:", error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
