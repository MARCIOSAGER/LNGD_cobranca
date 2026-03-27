import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  // Seed Directors
  const directors = await Promise.all([
    prisma.director.create({
      data: { name: "Carlos Mendes", pista: "Pista Norte", phone: "5511999887766", email: "carlos@email.com" },
    }),
    prisma.director.create({
      data: { name: "Ana Ribeiro", pista: "Pista Sul", phone: "5511988776655", email: "ana@email.com" },
    }),
    prisma.director.create({
      data: { name: "Roberto Silva", pista: "Pista Leste", phone: "5511977665544", email: "roberto@email.com" },
    }),
    prisma.director.create({
      data: { name: "Marta Oliveira", pista: "Pista Oeste", phone: "5511966554433", email: "marta@email.com" },
    }),
  ]);

  // Seed Invoices
  await Promise.all([
    prisma.invoice.create({
      data: {
        nfNumber: "NF-2026-0041", items: "Kit Catálogo Premium", amount: 2450.0,
        issueDate: new Date("2026-02-15"), dueDate: new Date("2026-03-15"),
        status: "OVERDUE", reminders: 2, directorId: directors[0].id,
      },
    }),
    prisma.invoice.create({
      data: {
        nfNumber: "NF-2026-0042", items: "Material Evangelístico", amount: 1800.0,
        issueDate: new Date("2026-02-20"), dueDate: new Date("2026-03-20"),
        status: "PENDING", reminders: 1, directorId: directors[1].id,
      },
    }),
    prisma.invoice.create({
      data: {
        nfNumber: "NF-2026-0043", items: "Bíblias e Livros", amount: 3200.0,
        issueDate: new Date("2026-01-10"), dueDate: new Date("2026-02-10"),
        status: "OVERDUE", reminders: 3, directorId: directors[2].id,
      },
    }),
    prisma.invoice.create({
      data: {
        nfNumber: "NF-2026-0044", items: "Camisetas Evento", amount: 950.0,
        issueDate: new Date("2026-03-01"), dueDate: new Date("2026-03-31"),
        status: "PENDING", reminders: 0, directorId: directors[3].id,
      },
    }),
  ]);

  console.log("✅ Seed concluído!");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
