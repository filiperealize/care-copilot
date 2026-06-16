import type { CareStepId, MaturityLevel } from "../types/lead";

export interface CareStepContent {
  id: CareStepId;
  title: string;
  name: string;
  objective: string;
  opening: string;
  questions: string[];
  microPhrases: string[];
}

export const careSteps: CareStepContent[] = [
  {
    id: "C",
    title: "C - Contexto",
    name: "Contexto",
    objective: "Entender cenario atual, estrutura, rotina de gestao e momento da empresa.",
    opening: "Vi que voces estao olhando para temas de gestao de pessoas. Como isso funciona hoje no dia a dia?",
    questions: [
      "Quando precisam alinhar expectativa ou dar feedback, como esse processo acontece?",
      "Existe algum ciclo, mesmo que simples, de avaliacao, metas ou conversas com colaboradores?",
      "O que fez esse tema ganhar prioridade agora?",
      "Quem sente mais essa dor hoje: RH, lideres ou colaboradores?"
    ],
    microPhrases: ["Faz sentido.", "Quero entender o contexto antes de sugerir caminho.", "Me ajuda a conectar isso com a rotina dos lideres.", "Vou te fazer algumas perguntas para nao pular cedo para solucao."]
  },
  {
    id: "A",
    title: "A - Alinhamento",
    name: "Alinhamento",
    objective: "Entender impacto, prioridade, urgencia e consequencias.",
    opening: "Quando esse acompanhamento nao esta claro, onde costuma doer mais: RH, lideres ou colaboradores?",
    questions: [
      "Isso impacta mais promocao, desenvolvimento, reconhecimento, clima ou tomada de decisao?",
      "O que voces gostariam que estivesse mais claro para os lideres?",
      "Se nada mudar nos proximos meses, qual o maior risco?",
      "O que ja tentaram fazer para resolver ou contornar isso?"
    ],
    microPhrases: ["Isso ajuda a dimensionar impacto.", "Boa, entao a dor nao e so operacional.", "Vamos separar sintoma de prioridade.", "Quero entender consequencia, nao apenas funcionalidade."]
  },
  {
    id: "R",
    title: "R - Relevancia",
    name: "Relevancia",
    objective: "Conectar os sinais capturados com uma hipotese de valor.",
    opening: "Pelo que voce trouxe, vou testar uma hipotese para ver se estou lendo corretamente.",
    questions: [
      "O que nessa hipotese conversa com o que voces querem resolver?",
      "O ganho mais importante seria clareza, adesao dos lideres ou dados para decisao?",
      "O que tornaria uma solucao realmente util para voces?",
      "Se a gente olhasse uma demonstracao depois, qual cenario teria que aparecer nela?"
    ],
    microPhrases: ["Vou colocar em linguagem simples.", "Me corrija se eu estiver simplificando demais.", "A ideia nao e pesar o processo, e dar clareza.", "Estou testando a hipotese antes de recomendar o caminho."]
  },
  {
    id: "E",
    title: "E - Encaminhamento",
    name: "Encaminhamento",
    objective: "Recomendar o proximo passo comercial com base em fit, dor e maturidade.",
    opening: "Com esse contexto, o proximo passo mais util parece ser alinhar um diagnostico objetivo.",
    questions: [
      "Quem mais deveria participar dessa conversa para ela ser produtiva?",
      "Qual seria um bom criterio de sucesso para o proximo encontro?",
      "Faz sentido seguirmos com uma conversa mais aplicada ao caso de voces?",
      "Existe algum prazo, ciclo ou decisao interna que precisamos considerar?"
    ],
    microPhrases: ["Nao quero pular para demonstracao cedo demais.", "O melhor proximo passo depende do nivel de clareza da dor.", "Vamos envolver quem decide e quem sente a dor.", "Se ainda faltar contexto, melhor aprofundar antes de demonstrar."]
  }
];

export const maturityHypotheses: Record<MaturityLevel, string> = {
  Baixa: "Pelo que voce trouxe, parece que o desafio principal e criar uma primeira estrutura de gestao de desempenho sem deixar o processo pesado. O foco seria dar clareza para lideres e colaboradores sobre expectativas, feedbacks e desenvolvimento.",
  Media: "Parece que voces ja tem alguma pratica, mas ela ainda depende muito de planilhas, formularios ou esforco manual do RH. O ganho aqui seria padronizar o processo, aumentar adesao dos lideres e transformar essas informacoes em dados uteis para decisao.",
  Alta: "Parece que voces ja tem uma base estruturada. O proximo passo seria evoluir governanca, dados e conexao entre performance, desenvolvimento, sucessao e aprendizagem."
};
