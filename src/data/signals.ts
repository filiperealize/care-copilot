export interface SignalRule {
  id: string;
  label: string;
  keywords: string[];
}

export const signalRules: SignalRule[] = [
  { id: "performance-pain", label: "Dor de performance", keywords: ["desempenho", "avaliacao", "performance", "calibracao"] },
  { id: "feedback", label: "Interesse em feedback", keywords: ["feedback", "1:1", "one on one", "conversa"] },
  { id: "pdi", label: "Interesse em PDI", keywords: ["pdi", "desenvolvimento", "plano de desenvolvimento"] },
  { id: "climate", label: "Dor de clima", keywords: ["clima", "engajamento", "pesquisa"] },
  { id: "okrs", label: "Interesse em OKRs/metas", keywords: ["okr", "okrs", "metas", "objetivos"] },
  { id: "manual", label: "Processo manual", keywords: ["planilha", "formulario", "manual", "google forms", "excel"] },
  { id: "low-maturity", label: "Maturidade baixa", keywords: ["nao tem processo", "cada gestor", "informal", "sem metas", "sem historico"] },
  { id: "mid-maturity", label: "Maturidade media", keywords: ["planilha", "formulario", "avaliacao anual", "baixa adesao", "rh centraliza"] },
  { id: "high-maturity", label: "Maturidade alta", keywords: ["people analytics", "sucessao", "governanca", "learning", "criterios definidos"] },
  { id: "decision-maker", label: "Decisor envolvido", keywords: ["ceo", "founder", "fundador", "diretor", "head", "chro", "vp"] },
  { id: "no-decision-maker", label: "Sem decisor", keywords: ["analista", "assistente", "sem decisor", "nao participa decisor"] },
  { id: "urgency", label: "Urgencia", keywords: ["urgente", "este trimestre", "3 meses", "q3", "q4", "prioridade agora"] },
  { id: "no-priority", label: "Sem prioridade clara", keywords: ["sem prioridade", "talvez", "mais para frente", "sem prazo"] },
  { id: "budget", label: "Orcamento mapeado", keywords: ["orcamento", "budget", "verba", "aprovado"] },
  { id: "no-budget", label: "Sem orcamento", keywords: ["sem budget", "sem orcamento", "sem verba"] }
];
