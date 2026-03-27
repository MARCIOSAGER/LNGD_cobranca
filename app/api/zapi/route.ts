import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { generateSpeech } from "@/lib/elevenlabs";
import { sendAudioMessage, sendTextMessage } from "@/lib/zapi";
import { buildMessage, formatCurrency, formatDate, selectTemplate, type TemplateKey } from "@/lib/templates";

// POST /api/zapi — Enviar cobrança via WhatsApp (manual)
export async function POST(request: NextRequest) {
  const body = await request.json();
  const { invoiceId, directorId, template, type = "audio" } = body;

  if (!invoiceId || !directorId) {
    return NextResponse.json({ error: "invoiceId e directorId são obrigatórios" }, { status: 400 });
  }

  const invoice = await db.invoice.findUnique({ where: { id: invoiceId } });
  const director = await db.director.findUnique({ where: { id: directorId } });

  if (!invoice || !director) {
    return NextResponse.json({ error: "NF ou Diretor não encontrado" }, { status: 404 });
  }

  const templateKey: TemplateKey = template || selectTemplate(invoice.reminders);
  const message = buildMessage(templateKey, {
    nome: director.name,
    nf: invoice.nfNumber,
    valor: formatCurrency(invoice.amount),
    itens: invoice.items,
    vencimento: formatDate(invoice.dueDate),
    pista: director.pista,
  });

  try {
    let zapiResult: any;
    let logType: "AUDIO" | "TEXT" = "TEXT";

    if (type === "audio") {
      const audioBuffer = await generateSpeech(message);
      const audioBase64 = `data:audio/mpeg;base64,${audioBuffer.toString("base64")}`;
      zapiResult = await sendAudioMessage(director.phone, audioBase64);
      logType = "AUDIO";
    } else {
      zapiResult = await sendTextMessage(director.phone, message);
    }

    // Log
    await db.billingLog.create({
      data: {
        type: logType,
        channel: "whatsapp",
        template: templateKey,
        message,
        status: "sent",
        zapiMsgId: zapiResult?.messageId || zapiResult?.id || null,
        directorId: director.id,
        invoiceId: invoice.id,
      },
    });

    // Incrementar lembretes
    await db.invoice.update({
      where: { id: invoice.id },
      data: { reminders: { increment: 1 } },
    });

    return NextResponse.json({
      success: true,
      type: logType,
      zapiMessageId: zapiResult?.messageId || zapiResult?.id,
      message: `${logType === "AUDIO" ? "Áudio" : "Texto"} enviado para ${director.name}`,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
