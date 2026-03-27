import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

// GET /api/invoices — Listar NFs (com filtros)
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status");
  const directorId = searchParams.get("directorId");

  const where: any = {};
  if (status) where.status = status.toUpperCase();
  if (directorId) where.directorId = directorId;

  const invoices = await db.invoice.findMany({
    where,
    include: { director: true },
    orderBy: { dueDate: "asc" },
  });

  const total = invoices.reduce((s, i) => s + i.amount, 0);

  return NextResponse.json({ invoices, total: invoices.length, totalAmount: total });
}

// POST /api/invoices — Criar NF (individual ou batch)
export async function POST(request: NextRequest) {
  const body = await request.json();

  // Batch import
  if (body.invoices && Array.isArray(body.invoices)) {
    const results = [];
    for (const inv of body.invoices) {
      try {
        // Tentar vincular diretor pelo nome
        let directorId = inv.directorId;
        if (!directorId && (inv.diretor || inv.directorName)) {
          const name = inv.diretor || inv.directorName;
          const director = await db.director.findFirst({
            where: { name: { contains: name, mode: "insensitive" } },
          });
          directorId = director?.id;
        }
        if (!directorId) {
          results.push({ nf: inv.nf || inv.nfNumber, status: "error", error: "Diretor não encontrado" });
          continue;
        }

        const created = await db.invoice.create({
          data: {
            nfNumber: inv.nf || inv.nfNumber || inv.nota_fiscal,
            items: inv.itens || inv.items || inv.descricao || "",
            amount: parseFloat(inv.valor || inv.amount || 0),
            issueDate: new Date(inv.emissao || inv.issueDate || inv.data_emissao || new Date()),
            dueDate: new Date(inv.vencimento || inv.dueDate || inv.data_vencimento || new Date()),
            status: (inv.status === "paga" || inv.status === "PAID") ? "PAID" : "PENDING",
            directorId,
          },
        });
        results.push({ nf: created.nfNumber, id: created.id, status: "created" });
      } catch (err: any) {
        results.push({ nf: inv.nf || inv.nfNumber, status: "error", error: err.message });
      }
    }
    return NextResponse.json({ success: true, imported: results.filter(r => r.status === "created").length, results });
  }

  // Single create
  try {
    let directorId = body.directorId;
    if (!directorId && (body.diretor || body.directorName)) {
      const director = await db.director.findFirst({
        where: { name: { contains: body.diretor || body.directorName, mode: "insensitive" } },
      });
      directorId = director?.id;
    }
    if (!directorId) {
      return NextResponse.json({ error: "Diretor não encontrado" }, { status: 400 });
    }

    const invoice = await db.invoice.create({
      data: {
        nfNumber: body.nf || body.nfNumber || body.nota_fiscal,
        items: body.itens || body.items || "",
        amount: parseFloat(body.valor || body.amount || 0),
        issueDate: new Date(body.emissao || body.issueDate || new Date()),
        dueDate: new Date(body.vencimento || body.dueDate || new Date()),
        status: "PENDING",
        directorId,
      },
    });

    return NextResponse.json({ success: true, id: invoice.id, message: "NF cadastrada com sucesso" });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// PATCH /api/invoices — Atualizar NF
export async function PATCH(request: NextRequest) {
  const body = await request.json();
  if (!body.id) return NextResponse.json({ error: "ID obrigatório" }, { status: 400 });

  const data: any = {};
  if (body.status) data.status = body.status.toUpperCase();
  if (body.nfNumber) data.nfNumber = body.nfNumber;
  if (body.items) data.items = body.items;
  if (body.amount) data.amount = parseFloat(body.amount);
  if (body.dueDate) data.dueDate = new Date(body.dueDate);

  const updated = await db.invoice.update({ where: { id: body.id }, data });
  return NextResponse.json({ success: true, invoice: updated });
}

// DELETE /api/invoices — Excluir NF
export async function DELETE(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "ID obrigatório" }, { status: 400 });

  await db.invoice.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
