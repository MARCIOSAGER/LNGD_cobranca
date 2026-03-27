import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import * as XLSX from "xlsx";

// POST /api/import — Importar dados via Excel/CSV upload
export async function POST(request: NextRequest) {
  const formData = await request.formData();
  const file = formData.get("file") as File;

  if (!file) {
    return NextResponse.json({ error: "Arquivo obrigatório" }, { status: 400 });
  }

  try {
    const buffer = Buffer.from(await file.arrayBuffer());
    const workbook = XLSX.read(buffer, { type: "buffer", cellDates: true });
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    const data: any[] = XLSX.utils.sheet_to_json(sheet, { defval: "" });

    if (data.length === 0) {
      return NextResponse.json({ error: "Planilha vazia" }, { status: 400 });
    }

    const cols = Object.keys(data[0]).map((c) => c.toLowerCase().trim());
    const isInvoice = cols.some((c) =>
      ["nf", "nota", "nota_fiscal", "nf_number", "numero_nf"].includes(c)
    );

    if (isInvoice) {
      const results = [];
      for (const row of data) {
        const get = (keys: string[]) => {
          for (const k of keys) {
            const found = Object.keys(row).find((c) => keys.includes(c.toLowerCase().trim()));
            if (found && row[found]) return row[found];
          }
          return "";
        };

        const dirName = String(get(["diretor", "director", "nome_diretor"]));
        const director = await db.director.findFirst({
          where: { name: { contains: dirName, mode: "insensitive" } },
        });

        if (!director) {
          results.push({ nf: get(["nf", "nota", "nota_fiscal"]), status: "error", error: `Diretor "${dirName}" não encontrado` });
          continue;
        }

        const fmtDate = (v: any) => {
          if (!v) return new Date();
          if (v instanceof Date) return v;
          if (typeof v === "string" && v.includes("/")) {
            const p = v.split("/");
            return new Date(`${p[2]}-${p[1]}-${p[0]}`);
          }
          return new Date(v);
        };

        try {
          const nfNumber = String(get(["nf", "nota", "nota_fiscal", "nf_number", "numero_nf"]));
          const created = await db.invoice.create({
            data: {
              nfNumber,
              items: String(get(["itens", "items", "descricao", "descrição", "produtos"])),
              amount: parseFloat(get(["valor", "amount", "total"])) || 0,
              issueDate: fmtDate(get(["emissao", "emissão", "data_emissao", "issue_date"])),
              dueDate: fmtDate(get(["vencimento", "due_date", "data_vencimento", "prazo"])),
              status: String(get(["status"])).toLowerCase().includes("pag") ? "PAID" : "PENDING",
              directorId: director.id,
            },
          });
          results.push({ nf: nfNumber, id: created.id, status: "created" });
        } catch (err: any) {
          results.push({ nf: get(["nf"]), status: "error", error: err.message });
        }
      }
      return NextResponse.json({
        success: true,
        type: "invoices",
        imported: results.filter((r) => r.status === "created").length,
        errors: results.filter((r) => r.status === "error").length,
        results,
      });
    } else {
      // Directors import
      const results = [];
      for (const row of data) {
        const get = (keys: string[]) => {
          for (const k of keys) {
            const found = Object.keys(row).find((c) => keys.includes(c.toLowerCase().trim()));
            if (found && row[found]) return row[found];
          }
          return "";
        };

        try {
          const created = await db.director.create({
            data: {
              name: String(get(["nome", "name", "diretor"])),
              pista: String(get(["pista", "track", "setor"])),
              phone: String(get(["telefone", "phone", "celular", "whatsapp"])),
              email: String(get(["email", "e-mail"])) || null,
            },
          });
          results.push({ name: created.name, id: created.id, status: "created" });
        } catch (err: any) {
          results.push({ name: get(["nome"]), status: "error", error: err.message });
        }
      }
      return NextResponse.json({
        success: true,
        type: "directors",
        imported: results.filter((r) => r.status === "created").length,
        results,
      });
    }
  } catch (err: any) {
    return NextResponse.json({ error: `Erro ao processar arquivo: ${err.message}` }, { status: 500 });
  }
}
