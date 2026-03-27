import { NextRequest, NextResponse } from "next/server";
import { generateSpeech } from "@/lib/elevenlabs";
import { db } from "@/lib/db";
import { buildMessage, formatCurrency, formatDate, selectTemplate, type TemplateKey } from "@/lib/templates";

// POST /api/elevenlabs — Gerar áudio de cobrança
export async function POST(request: NextRequest) {
  const body = await request.json();
  const { invoiceId, directorId, template } = body;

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
    const audioBuffer = await generateSpeech(message);
    const audioBase64 = audioBuffer.toString("base64");

    return new NextResponse(audioBuffer, {
      headers: {
        "Content-Type": "audio/mpeg",
        "Content-Disposition": `attachment; filename="cobranca-${invoice.nfNumber}.mp3"`,
        "X-Message-Text": encodeURIComponent(message),
        "X-Audio-Base64-Length": String(audioBase64.length),
      },
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
