// ─── Templates de Mensagem de Cobrança ───────────────────────────

export const TEMPLATES = {
  lembrete_amigavel: {
    name: "Lembrete Amigável",
    text: `Olá {nome}, aqui é o Pastor Esteban. A paz do Senhor esteja com você! Estou entrando em contato para lembrar que a nota fiscal {nf}, no valor de {valor}, referente a {itens}, tem vencimento para {vencimento}. Peço que verifique e providencie o pagamento quando possível. Deus abençoe!`,
  },
  cobranca_urgente: {
    name: "Cobrança Urgente",
    text: `Querido {nome}, aqui é o Pastor Esteban. A paz do Senhor! Preciso conversar com você sobre a nota fiscal {nf}, no valor de {valor}, que está vencida desde {vencimento}. É muito importante regularizarmos essa pendência para que o ministério continue funcionando sem interrupções. Por favor, entre em contato comigo o mais breve possível. Que Deus te abençoe!`,
  },
  segundo_lembrete: {
    name: "Segundo Lembrete",
    text: `Olá {nome}, aqui é o Pastor Esteban novamente. Gostaria de lembrar mais uma vez sobre a nota fiscal {nf}, valor de {valor}, referente a {itens}. O vencimento era {vencimento} e precisamos regularizar essa situação. Conto com sua atenção. Deus abençoe a {pista}!`,
  },
  agradecimento: {
    name: "Agradecimento",
    text: `Olá {nome}, aqui é o Pastor Esteban. Glória a Deus! Recebemos o pagamento da nota fiscal {nf}, no valor de {valor}. Muito obrigado pela sua fidelidade e compromisso com o ministério dos Legendários. Que o Senhor continue abençoando a {pista}. Um forte abraço!`,
  },
} as const;

export type TemplateKey = keyof typeof TEMPLATES;

interface MessageData {
  nome: string;
  nf: string;
  valor: string;
  itens: string;
  vencimento: string;
  pista: string;
}

export function buildMessage(templateKey: TemplateKey, data: MessageData): string {
  let text = TEMPLATES[templateKey].text;
  text = text.replace("{nome}", data.nome);
  text = text.replace("{nf}", data.nf);
  text = text.replace("{valor}", data.valor);
  text = text.replace("{itens}", data.itens);
  text = text.replace("{vencimento}", data.vencimento);
  text = text.replace("{pista}", data.pista);
  return text;
}

export function formatCurrency(value: number): string {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export function formatDate(date: Date): string {
  return date.toLocaleDateString("pt-BR");
}

// Seleciona o template baseado no número de lembretes já enviados
export function selectTemplate(reminders: number): TemplateKey {
  if (reminders === 0) return "lembrete_amigavel";
  if (reminders === 1) return "segundo_lembrete";
  return "cobranca_urgente";
}
