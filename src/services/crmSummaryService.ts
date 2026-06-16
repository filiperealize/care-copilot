import { maturityHypotheses } from "../data/careQuestions";
import type { CareStepId, Lead } from "../types/lead";

const stepLabels: Record<CareStepId, string> = {
  C: "Contexto",
  A: "Alinhamento",
  R: "Relevancia",
  E: "Encaminhamento"
};

export function buildAskedQuestionsSummary(lead: Lead): string {
  const askedQuestions = lead.askedQuestions ?? [];
  if (askedQuestions.length === 0) return "Nenhuma pergunta marcada ainda.";

  return (["C", "A", "R", "E"] as CareStepId[])
    .map((step) => {
      const questions = askedQuestions.filter((question) => question.step === step);
      if (questions.length === 0) return "";
      return [
        `${stepLabels[step]}:`,
        ...questions.map((question) => `- ${question.text}${question.productConnection ? ` | Produto ligado: ${question.productConnection}` : ""}`)
      ].join("\n");
    })
    .filter(Boolean)
    .join("\n");
}

export function buildExecutiveSummary(lead: Lead): string {
  return [
    `Conta: ${lead.companyName || "Nao informado"} (${lead.employeeCount || "?"} colaboradores, ${lead.segment || "segmento nao informado"}).`,
    `Contato: ${lead.contactName || "Nao informado"} - ${lead.contactRole || "cargo nao informado"}.`,
    `Foco da conversa: ${lead.productFocus || "Geral"}.`,
    `ICP: ${lead.icpClassification} (${lead.icpScore}/100). Maturidade: ${lead.maturity}.`,
    `Dor principal: ${lead.mainPain || "A validar"}.`,
    `Hipotese: ${maturityHypotheses[lead.maturity]}`,
    `Produtos recomendados: ${lead.recommendedProducts.join(", ")}.`,
    `Proximo passo: ${lead.recommendedNextStep}.`
  ].join("\n");
}

export function buildHubspotSummary(lead: Lead): string {
  return [
    "[CARE Copilot]",
    buildExecutiveSummary(lead),
    "",
    "Dores e sinais:",
    `${[...lead.detectedPains, ...lead.detectedSignals].filter(Boolean).join("; ") || "Sem sinais suficientes."}`,
    "",
    "Perguntas feitas:",
    buildAskedQuestionsSummary(lead),
    "",
    "Notas C.A.R.E:",
    `Contexto: ${lead.careNotes.C || "A preencher"}`,
    `Alinhamento: ${lead.careNotes.A || "A preencher"}`,
    `Relevancia: ${lead.careNotes.R || "A preencher"}`,
    `Encaminhamento: ${lead.careNotes.E || "A preencher"}`
  ].join("\n");
}

export function buildFollowUp(lead: Lead): string {
  return `Oi ${lead.contactName || "time"}, obrigado pela conversa. Pelo que entendi, o principal tema agora e ${lead.mainPain || "organizar a gestao de desempenho"} e faz sentido aprofundarmos como a Qulture.Rocks pode apoiar sem tornar o processo pesado. Sugiro seguirmos com ${lead.recommendedNextStep.toLowerCase()}.`;
}
