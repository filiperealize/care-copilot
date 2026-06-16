export type Persona = "Fundador ou CEO" | "Lider de RH" | "Coordenacao de RH" | "Analista de RH" | "Lideranca de area";

export interface PersonaProfile {
  persona: Persona;
  roleInSmallBusiness: string;
  usuallyKnows: string[];
  mayNotKnow: string[];
  conversationGoal: string;
  commercialRisk: string;
  bestTone: string;
}

export const personaKeywords: Record<Persona, string[]> = {
  "Fundador ou CEO": ["ceo", "founder", "fundador", "socio", "diretor executivo", "co-founder", "owner"],
  "Lider de RH": ["head de people", "head de rh", "diretor de pessoas", "diretora de pessoas", "chro", "people lead", "people manager", "lider de rh", "gerente de gente"],
  "Coordenacao de RH": ["coordenador", "coordenadora", "gerente de rh", "business partner", "bp", "hrbp", "rh generalista"],
  "Analista de RH": ["analista", "assistente", "estagiario", "pesquisando", "levantando", "people ops", "ops de rh"],
  "Lideranca de area": ["lider", "gerente comercial", "gerente de area", "operacoes", "diretor de area", "head comercial", "head de operacoes"]
};

export const personaProfiles: Record<Persona, PersonaProfile> = {
  "Analista de RH": {
    persona: "Analista de RH",
    roleInSmallBusiness: "Normalmente esta levantando informacoes, comparando ferramentas e sentindo a dor operacional de planilhas, cobrancas e retrabalho.",
    usuallyKnows: ["Como o processo roda na pratica", "Onde estao os retrabalhos", "Quais planilhas e formularios existem", "Quem cobra os lideres"],
    mayNotKnow: ["Orcamento", "Prioridade da diretoria", "Criterios de decisao", "Prazo real de compra"],
    conversationGoal: "Entender a operacao real e mapear quem decide antes de propor demonstracao.",
    commercialRisk: "Fazer demonstracao para uma pessoa sem poder de decisao e sair sem pessoas-chave mapeadas.",
    bestTone: "Colaborativo, pratico e sem pressionar por orcamento cedo demais."
  },
  "Coordenacao de RH": {
    persona: "Coordenacao de RH",
    roleInSmallBusiness: "Costuma ser dona da execucao do processo e ponte entre operacao, lideres e diretoria.",
    usuallyKnows: ["Adesao dos lideres", "Calendario de ciclos", "Dificuldades do RH", "Qualidade dos dados"],
    mayNotKnow: ["Orcamento final", "Prioridade do CEO", "Plano completo de pessoas"],
    conversationGoal: "Quantificar friccao operacional, entender adesao e preparar caminho para decisor.",
    commercialRisk: "Ficar preso em funcionalidade e perder impacto para lideranca.",
    bestTone: "Consultivo, objetivo e orientado a processo."
  },
  "Lider de RH": {
    persona: "Lider de RH",
    roleInSmallBusiness: "Geralmente e sponsor funcional: conecta dor de gestao, lideranca, clima, desenvolvimento e decisao de pessoas.",
    usuallyKnows: ["Prioridades do RH", "Dores de lideranca", "Momento da empresa", "Possivel orcamento ou caminho interno"],
    mayNotKnow: ["Detalhe operacional de cada planilha", "Todas as limitacoes tecnicas", "Aderencia de cada lider"],
    conversationGoal: "Validar prioridade, impacto e criterio para avancar para diagnostico ou demonstracao aplicada.",
    commercialRisk: "Falar de funcionalidades antes de amarrar impacto e decisores envolvidos.",
    bestTone: "Estrategico, natural e com hipoteses de valor."
  },
  "Fundador ou CEO": {
    persona: "Fundador ou CEO",
    roleInSmallBusiness: "Em empresas pequenas, costuma decidir ou influenciar orcamento e quer entender impacto em crescimento, lideranca e escala.",
    usuallyKnows: ["Prioridade do negocio", "Momento de crescimento", "Orcamento aproximado", "Dor de lideranca"],
    mayNotKnow: ["Detalhe operacional do processo de RH", "Esforco manual do time", "Nuances de avaliacao e PDI"],
    conversationGoal: "Traduzir gestao de desempenho para impacto de negocio, risco de escala e qualidade da lideranca.",
    commercialRisk: "Soar operacional demais e perder a atencao executiva.",
    bestTone: "Direto, simples e sem jargao de RH em excesso."
  },
  "Lideranca de area": {
    persona: "Lideranca de area",
    roleInSmallBusiness: "Sente a dor na rotina dos times: expectativa, feedback, metas, performance e desenvolvimento.",
    usuallyKnows: ["Dor dos lideres", "Dificuldade de dar feedback", "Problemas de alinhamento", "Impacto no time"],
    mayNotKnow: ["Orcamento", "Processo formal de RH", "Criterios de compra"],
    conversationGoal: "Entender a dor de lideranca e conectar com RH para construir caso interno.",
    commercialRisk: "Tratar como decisor unico quando pode ser influenciador da dor.",
    bestTone: "Pratico, conectado a rotina de gestao e exemplos reais."
  }
};
