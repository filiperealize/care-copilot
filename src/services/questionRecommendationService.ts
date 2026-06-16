import { careSteps } from "../data/careQuestions";
import { inferProductConnection, smartQuestions, type SmartQuestion } from "../data/questionBank";
import { personaKeywords, personaProfiles, type Persona, type PersonaProfile } from "../data/personas";
import type { CareStepId, Lead } from "../types/lead";

const normalize = (text: string) => text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export function inferPersona(lead: Lead): Persona {
  const source = normalize(`${lead.contactRole} ${lead.crmNotes}`);
  const found = Object.entries(personaKeywords).find(([, keywords]) => keywords.some((keyword) => source.includes(normalize(keyword))));
  return (found?.[0] as Persona | undefined) ?? "Lider de RH";
}

export function getPersonaProfile(lead: Lead): PersonaProfile {
  return personaProfiles[inferPersona(lead)];
}

function scoreQuestion(question: SmartQuestion, lead: Lead, persona: Persona): number {
  let score = 0;
  if (question.products?.includes(lead.productFocus)) score += 8;
  if (lead.productFocus !== "Geral" && !question.products?.includes(lead.productFocus)) score -= 2;
  if (question.maturity?.includes(lead.maturity)) score += 4;
  if (question.personas?.includes(persona)) score += 6;
  if (question.signals?.some((signal) => lead.detectedSignals.includes(signal) || lead.detectedPains.includes(signal))) score += 3;
  if (question.commercialMoment === "anti-demo" && lead.icpClassification !== "Forte") score += 2;
  if (question.commercialMoment === "avancar" && lead.icpClassification === "Forte") score += 2;
  if (!question.maturity && !question.personas && !question.signals) score += 1;
  return score;
}

export function getRecommendedQuestions(lead: Lead, step: CareStepId): SmartQuestion[] {
  const persona = inferPersona(lead);
  const stepQuestions = smartQuestions.filter((question) => question.step === step);
  const productQuestions = lead.productFocus !== "Geral"
    ? stepQuestions.filter((question) => question.products?.includes(lead.productFocus))
    : [];
  const sourceQuestions = productQuestions.length > 0 ? productQuestions : stepQuestions;

  return sourceQuestions
    .map((question) => ({ question, score: scoreQuestion(question, lead, persona) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 5)
    .map(({ question }) => ({
      ...question,
      productConnection: question.productConnection ?? inferProductConnection(question)
    }));
}

export function getSupportQuestions(lead: Lead, step: CareStepId): SmartQuestion[] {
  const persona = inferPersona(lead);
  return smartQuestions
    .filter((question) => question.step === step)
    .filter((question) => !question.products?.includes(lead.productFocus))
    .map((question) => ({ question, score: scoreQuestion(question, lead, persona) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map(({ question }) => ({
      ...question,
      productConnection: question.productConnection ?? inferProductConnection(question)
    }));
}

export function getFallbackQuestions(step: CareStepId): SmartQuestion[] {
  const careStep = careSteps.find((item) => item.id === step);
  return (careStep?.questions ?? []).map((text, index) => ({
    id: `${step}-fallback-${index}`,
    step,
    text,
    why: "Pergunta base da metodologia C.A.R.E.",
    tags: ["base"],
    productConnection: inferProductConnection({
      id: `${step}-fallback-${index}`,
      step,
      text,
      why: "Pergunta base da metodologia C.A.R.E.",
      tags: ["base"]
    })
  }));
}
