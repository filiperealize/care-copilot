import type { ConfidenceLevel, HubspotExtraction } from "../types/lead";
import { signalRules } from "../data/signals";

const fields = [
  "companyName",
  "domain",
  "segment",
  "employeeCount",
  "contactName",
  "contactRole",
  "email",
  "phone",
  "leadSource",
  "pipelineStage",
  "owner",
  "createdAt",
  "lastActivity",
  "productInterest",
  "crmNotes",
  "detectedPains",
  "detectedSignals"
] as const;

const normalize = (text: string) =>
  text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

function pickLabeled(text: string, labels: string[]): string {
  const escaped = labels.map((label) => label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|");
  const match = text.match(new RegExp(`(?:${escaped})\\s*[:\\-]?\\s*([^\\n\\r]+)`, "i"));
  return match?.[1]?.trim() ?? "";
}

function confidence(value: unknown, strong = false): ConfidenceLevel {
  if (Array.isArray(value)) return value.length > 0 ? "Alta" : "Baixa";
  if (typeof value === "number") return value > 0 ? "Alta" : "Baixa";
  if (typeof value === "string" && value.trim().length > 0) return strong ? "Alta" : "Media";
  return "Baixa";
}

export function detectCommercialSignals(text: string): string[] {
  const normalized = normalize(text);
  return signalRules
    .filter((rule) => rule.keywords.some((keyword) => normalized.includes(normalize(keyword))))
    .map((rule) => rule.label);
}

export function parseHubspotText(rawText: string): HubspotExtraction {
  const text = rawText.trim();
  const normalized = normalize(text);
  const email = text.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i)?.[0] ?? "";
  const domain = text.match(/(?:https?:\/\/)?(?:www\.)?([a-z0-9-]+\.[a-z]{2,})(?:\/|\s|$)/i)?.[1] ?? email.split("@")[1] ?? "";
  const phone = text.match(/(?:\+?55\s*)?(?:\(?\d{2}\)?\s*)?(?:9\s*)?\d{4}[-\s]?\d{4}/)?.[0] ?? "";
  const employeeMatch = normalized.match(/(\d{1,4})\s*(?:colaboradores|funcionarios|pessoas|employees|colabs)/);
  const employeeCount = employeeMatch ? Number(employeeMatch[1]) : "";

  const detectedSignals = detectCommercialSignals(text);
  const detectedPains = detectedSignals.filter((signal) => /dor|feedback|pdi|clima|okr|manual|performance/i.test(signal));
  const role =
    pickLabeled(text, ["Cargo", "Job title", "Funcao"]) ||
    (text.match(/\b(CEO|Fundador|Socio|Head de People|Head de RH|Lider de RH|Gerente de RH|Coordenador de RH|Analista de RH|Responsavel por Pessoas|Diretor de Pessoas)\b/i)?.[0] ?? "");

  const extraction: Omit<HubspotExtraction, "confidenceByField"> = {
    companyName: pickLabeled(text, ["Empresa", "Company", "Nome da empresa"]) || text.split(/\r?\n/).find((line) => line.length > 3 && !line.includes("@"))?.trim() || "",
    domain,
    segment: pickLabeled(text, ["Segmento", "Industry", "Setor"]),
    employeeCount,
    contactName: pickLabeled(text, ["Contato", "Nome do contato", "Contact", "Lead"]),
    contactRole: role,
    email,
    phone,
    leadSource: pickLabeled(text, ["Fonte", "Origem", "Lead source"]),
    pipelineStage: pickLabeled(text, ["Etapa", "Funil", "Pipeline stage"]),
    owner: pickLabeled(text, ["Responsavel", "Proprietario", "Owner"]),
    createdAt: pickLabeled(text, ["Criado em", "Data de criacao", "Create date"]),
    lastActivity: pickLabeled(text, ["Ultima atividade", "Last activity"]),
    productInterest: pickLabeled(text, ["Produto de interesse", "Interesse"]) || detectedPains.join(", "),
    crmNotes: text,
    detectedPains,
    detectedSignals
  };

  const confidenceByField = fields.reduce((acc, field) => {
    acc[field] = confidence(extraction[field], ["email", "phone", "domain", "employeeCount"].includes(field));
    return acc;
  }, {} as HubspotExtraction["confidenceByField"]);

  return { ...extraction, confidenceByField };
}
