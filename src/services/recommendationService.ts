import { productRecommendations } from "../data/productRecommendations";
import type { HubspotExtraction, IcpClassification, MaturityLevel } from "../types/lead";

export function recommendProducts(maturity: MaturityLevel, pains: string[]): string[] {
  const products = productRecommendations[maturity];
  if (pains.some((pain) => /clima/i.test(pain)) && !products.includes("Pesquisa de Clima")) return [...products, "Pesquisa de Clima"];
  return products;
}

export function recommendNextStep(extraction: HubspotExtraction, icp: IcpClassification, maturity: MaturityLevel): string {
  const signals = extraction.detectedSignals.join(" ").toLowerCase();
  const hasPain = extraction.detectedPains.length > 0;
  const hasDecisionMaker = signals.includes("decisor") && !signals.includes("sem decisor");
  const hasUrgency = signals.includes("urgencia");
  const moderatePain = hasPain || hasUrgency;

  if (!hasDecisionMaker) return "Mapear pessoas-chave antes da demonstracao";
  if (!hasPain) return "Continuar conversa antes de avancar para demonstracao";
  if (icp === "Forte" && (maturity === "Media" || maturity === "Alta")) return "Agendar diagnostico/demonstracao";
  if (icp === "Forte" && maturity === "Baixa") return "Agendar conversa educativa com proposta de estruturacao";
  if (icp === "Medio" && moderatePain) return "Enviar material, nutrir e marcar nova conversa";
  if (icp === "Fraco" && !hasUrgency) return "Nutricao ou despriorizacao";
  return "Continuar conversa antes de avancar para demonstracao";
}
