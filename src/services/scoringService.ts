import type { HubspotExtraction, IcpClassification, MaturityLevel } from "../types/lead";

const hasAny = (signals: string[], terms: string[]) => signals.some((signal) => terms.some((term) => signal.toLowerCase().includes(term)));

export function classifyMaturity(extraction: HubspotExtraction): MaturityLevel {
  const signals = extraction.detectedSignals;
  if (hasAny(signals, ["alta", "people analytics", "sucessao"])) return "Alta";
  if (hasAny(signals, ["media", "manual", "processo manual"])) return "Media";
  return "Baixa";
}

export function calculateIcpScore(extraction: HubspotExtraction): number {
  let score = 0;
  const employees = Number(extraction.employeeCount || 0);
  const roleAndNotes = `${extraction.contactRole} ${extraction.crmNotes}`.toLowerCase();
  const signals = extraction.detectedSignals;

  if (employees >= 50 && employees <= 150) score += 20;
  if (/rh|people|chro|pessoas|talentos/.test(roleAndNotes)) score += 15;
  if (hasAny(signals, ["performance", "feedback", "clima", "pdi"])) score += 20;
  if (hasAny(signals, ["manual"])) score += 10;
  if (hasAny(signals, ["decisor"])) score += 15;
  if (hasAny(signals, ["urgencia"])) score += 10;
  if (hasAny(signals, ["orcamento"]) || /prioridade|orcamento|budget|verba/.test(roleAndNotes)) score += 10;

  return Math.min(score, 100);
}

export function classifyIcp(score: number): IcpClassification {
  if (score >= 75) return "Forte";
  if (score >= 45) return "Medio";
  return "Fraco";
}
