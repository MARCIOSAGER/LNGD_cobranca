# ⛪ LNGD Cobrança — Sistema de Cobrança Legendários

Sistema de cobrança automática para diretores de pista dos Legendários com **voz clonada do Pastor Esteban** via **ElevenLabs** + envio automático via **Z-API WhatsApp**.

## ⚡ Funcionalidades

- **Dashboard** — Visão geral de faturas vencidas, pendentes e pagas
- **Notas Fiscais** — CRUD completo de NFs com filtros e busca
- **Diretores de Pista** — Cadastro com telefone WhatsApp e link direto
- **Importação** — Excel (.xlsx/.csv), JSON e API REST
- **Voz & Cobrança** — Gerar áudio com IA e enviar via WhatsApp
- **Automação** — Cron job diário às 17h envia cobranças automaticamente
- **Webhooks** — Receber confirmação de leitura da Z-API

## 🏗️ Stack

| Tecnologia | Uso |
|---|---|
| **Next.js 15** | Frontend + Backend (App Router) |
| **Prisma** | ORM + Database |
| **PostgreSQL** | Banco de dados (Supabase/Neon) |
| **ElevenLabs** | Clonagem de voz + TTS |
| **Z-API** | Envio WhatsApp (áudio + texto) |
| **Vercel** | Deploy + Cron Jobs |
| **Tailwind CSS** | Estilização |

## 📂 Estrutura

```
LNGD_cobranca/
├── app/
│   ├── api/
│   │   ├── cron/          # ⏰ Cron job (17h BRT automático)
│   │   ├── invoices/      # CRUD de Notas Fiscais
│   │   ├── directors/     # CRUD de Diretores
│   │   ├── elevenlabs/    # Proxy seguro para TTS
│   │   ├── zapi/          # Envio WhatsApp
│   │   ├── webhooks/      # Receber eventos Z-API
│   │   └── import/        # Upload Excel/CSV
│   ├── dashboard/         # Página principal
│   ├── faturas/           # Gerenciar NFs
│   ├── diretores/         # Gerenciar diretores
│   ├── importar/          # Importar dados
│   ├── cobranca/          # Voz & cobrança manual
│   └── configuracoes/     # Settings e docs
├── components/
│   └── Sidebar.tsx
├── lib/
│   ├── db.ts              # Prisma client
│   ├── elevenlabs.ts      # ElevenLabs API
│   ├── zapi.ts            # Z-API client
│   └── templates.ts       # Templates de mensagem
├── prisma/
│   ├── schema.prisma      # Schema do banco
│   └── seed.ts            # Dados iniciais
├── vercel.json            # Cron: 0 20 * * * (17h BRT)
└── .env.example           # Variáveis de ambiente
```

## 🚀 Setup

### 1. Clonar e instalar

```bash
git clone https://github.com/MARCIOSAGER/LNGD_cobranca.git
cd LNGD_cobranca
npm install
```

### 2. Configurar variáveis de ambiente

```bash
cp .env.example .env
```

Edite o `.env` com suas credenciais:

```env
DATABASE_URL="postgresql://..."
ELEVENLABS_API_KEY="xi-..."
ELEVENLABS_VOICE_ID="..."
ZAPI_INSTANCE_ID="..."
ZAPI_TOKEN="..."
CRON_SECRET="..."
```

### 3. Configurar banco de dados

```bash
npx prisma db push
npx prisma db seed
```

### 4. Rodar localmente

```bash
npm run dev
```

Acesse: `http://localhost:3000`

## 🎙️ Clonar a Voz do Pastor Esteban

### Opção A — Gravação direta (recomendado)

1. Grave **1–3 minutos** do pastor lendo um texto de cobrança
2. Use microfone de boa qualidade, ambiente silencioso
3. Mantenha tom consistente durante toda a gravação
4. Acesse [elevenlabs.io](https://elevenlabs.io) → Voices → Add New → **Instant Voice Clone**
5. Faça upload do áudio e nomeie "Pastor Esteban"
6. Copie o **Voice ID** e adicione ao `.env`

### Opção B — A partir do YouTube

1. Extraia o áudio do vídeo do pastor
2. Corte 1–2 minutos onde ele fala sozinho (sem música)
3. Limpe o áudio (Audacity → remover ruído)
4. Suba na ElevenLabs como Instant Voice Clone

> ⚠️ **Importante**: A ElevenLabs exige consentimento do dono da voz para clonagem.

## ⏰ Automação — Cron Job

O arquivo `vercel.json` configura o cron:

```json
{
  "crons": [{
    "path": "/api/cron",
    "schedule": "0 20 * * *"
  }]
}
```

**20:00 UTC = 17:00 horário de Brasília**

### O que o cron faz:

1. Busca todas as NFs com vencimento ≤ hoje e status ≠ PAID
2. Verifica se já enviou cobrança no dia (evita spam)
3. Seleciona template baseado no nº de lembretes:
   - 0 lembretes → Lembrete Amigável
   - 1 lembrete → Segundo Lembrete
   - 2+ → Cobrança Urgente
4. Gera áudio com ElevenLabs (voz do Pastor Esteban)
5. Envia via Z-API WhatsApp (áudio ou texto como fallback)
6. Registra no banco de dados
7. Incrementa contador de lembretes

## 📊 Importação de Dados

### Via Excel/CSV

Faça upload de planilhas com os cabeçalhos:

**Notas Fiscais:** `nf, diretor, itens, valor, emissao, vencimento, status`

**Diretores:** `nome, pista, telefone, email`

O sistema aceita variações dos cabeçalhos (ex: `nota_fiscal`, `celular`, `whatsapp`).

### Via API REST

```bash
# Criar NF
curl -X POST https://seu-dominio.vercel.app/api/invoices \
  -H "Content-Type: application/json" \
  -d '{"nf":"NF-2026-0050","diretor":"Carlos","itens":"Kit","valor":1500,"vencimento":"2026-04-30"}'

# Batch de NFs
curl -X POST https://seu-dominio.vercel.app/api/invoices \
  -H "Content-Type: application/json" \
  -d '{"invoices":[{"nf":"NF-001","diretor":"Carlos","valor":1500},{"nf":"NF-002","diretor":"Ana","valor":2300}]}'

# Enviar cobrança manual
curl -X POST https://seu-dominio.vercel.app/api/zapi \
  -H "Content-Type: application/json" \
  -d '{"invoiceId":"xxx","directorId":"yyy","type":"audio"}'
```

## 🔗 Deploy no Vercel

1. Push para o GitHub
2. Importe o projeto no [Vercel](https://vercel.com)
3. Configure as **Environment Variables** (todas do `.env.example`)
4. Deploy automático com cron job ativo

## 📱 Configurar Z-API

1. Acesse [app.z-api.io](https://app.z-api.io)
2. Copie **Instance ID** e **Token** da sua instância
3. Configure o **Webhook URL**: `https://seu-dominio.vercel.app/api/webhooks`
4. Adicione ao `.env`

---

Feito com ❤️ para o ministério Legendários
