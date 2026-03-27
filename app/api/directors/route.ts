import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
  const directors = await db.director.findMany({
    include: {
      invoices: { where: { status: { in: ["PENDING", "OVERDUE"] } } },
      _count: { select: { invoices: true, logs: true } },
    },
    orderBy: { name: "asc" },
  });
  return NextResponse.json({ directors });
}

export async function POST(request: NextRequest) {
  const body = await request.json();

  // Batch
  if (body.directors && Array.isArray(body.directors)) {
    const results = [];
    for (const d of body.directors) {
      try {
        const created = await db.director.create({
          data: {
            name: d.nome || d.name,
            pista: d.pista || d.track || d.setor || "",
            phone: String(d.telefone || d.phone || d.celular || d.whatsapp || ""),
            email: d.email || d["e-mail"] || null,
          },
        });
        results.push({ name: created.name, id: created.id, status: "created" });
      } catch (err: any) {
        results.push({ name: d.nome || d.name, status: "error", error: err.message });
      }
    }
    return NextResponse.json({ success: true, imported: results.filter(r => r.status === "created").length, results });
  }

  // Single
  const director = await db.director.create({
    data: {
      name: body.nome || body.name,
      pista: body.pista || "",
      phone: String(body.telefone || body.phone || ""),
      email: body.email || null,
    },
  });
  return NextResponse.json({ success: true, id: director.id });
}

export async function PATCH(request: NextRequest) {
  const body = await request.json();
  if (!body.id) return NextResponse.json({ error: "ID obrigatório" }, { status: 400 });

  const data: any = {};
  if (body.name) data.name = body.name;
  if (body.pista) data.pista = body.pista;
  if (body.phone) data.phone = body.phone;
  if (body.email !== undefined) data.email = body.email;

  const updated = await db.director.update({ where: { id: body.id }, data });
  return NextResponse.json({ success: true, director: updated });
}

export async function DELETE(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "ID obrigatório" }, { status: 400 });
  await db.director.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
