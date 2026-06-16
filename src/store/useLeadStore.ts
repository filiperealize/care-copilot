import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { AskedQuestion, CareStepId, HubspotExtraction, Lead, LeadPriority, LeadStatus, ProductFocus } from "../types/lead";
import { calculateIcpScore, classifyIcp, classifyMaturity } from "../services/scoringService";
import { recommendNextStep, recommendProducts } from "../services/recommendationService";

interface LeadStore {
  leads: Lead[];
  addLead: (extraction: HubspotExtraction) => Lead;
  updateLead: (id: string, patch: Partial<Lead>) => void;
  deleteLead: (id: string) => void;
  updateCareNote: (id: string, step: CareStepId, note: string) => void;
  toggleAskedQuestion: (id: string, question: Omit<AskedQuestion, "askedAt">) => void;
}

const now = () => new Date().toISOString();
const today = () => new Date().toISOString().slice(0, 10);

function inferPriority(score: number, status: LeadStatus): LeadPriority {
  if (status === "Descartado" || status === "Nutrir") return "Baixa";
  if (score >= 75) return "Alta";
  if (score >= 45) return "Media";
  return "Baixa";
}

function inferProductFocus(extraction: HubspotExtraction): ProductFocus {
  const source = `${extraction.productInterest} ${extraction.crmNotes} ${extraction.detectedPains.join(" ")} ${extraction.detectedSignals.join(" ")}`.toLowerCase();
  if (/pdi|desenvolvimento/.test(source)) return "PDI";
  if (/clima|engajamento|cultura/.test(source)) return "Mapa de Clima e Cultura";
  if (/okr|meta|objetivo/.test(source)) return "Objetivos e Metas";
  if (/analytics|dados|relatorio|indicador/.test(source)) return "People Analytics";
  if (/learning|aprendizagem|treinamento|curso|lms|lxp/.test(source)) return "LMS e LXP";
  if (/sucessao|sucessor/.test(source)) return "Mapa de Sucessao";
  if (/1:1|one on one/.test(source)) return "1:1s";
  if (/feedback/.test(source)) return "Feedbacks";
  if (/avaliacao|desempenho|performance/.test(source)) return "Avaliacao de Desempenho";
  return "Geral";
}

function normalizeProductFocus(value: unknown, lead: HubspotExtraction): ProductFocus {
  const focus = String(value ?? "");
  const legacyMap: Record<string, ProductFocus> = {
    "Clima e Engajamento": "Mapa de Clima e Cultura",
    "Dados de Pessoas": "People Analytics",
    Aprendizagem: "LMS e LXP",
    Sucessao: "Mapa de Sucessao",
    "Feedbacks e 1:1s": "Feedbacks",
    "Sapiência": "Sapiencia"
  };
  return legacyMap[focus] ?? (focus as ProductFocus) ?? inferProductFocus(lead);
}

export function createLeadFromExtraction(extraction: HubspotExtraction, status: LeadStatus = "Novo"): Lead {
  const maturity = classifyMaturity(extraction);
  const icpScore = calculateIcpScore(extraction);
  const icpClassification = classifyIcp(icpScore);
  const mainPain = extraction.detectedPains[0] ?? extraction.productInterest ?? "A validar";
  const recommendedProducts = recommendProducts(maturity, extraction.detectedPains);
  const recommendedNextStep = recommendNextStep(extraction, icpClassification, maturity);

  return {
    ...extraction,
    id: crypto.randomUUID(),
    icpScore,
    icpClassification,
    maturity,
    mainPain,
    recommendedNextStep,
    recommendedProducts,
    productFocus: inferProductFocus(extraction),
    status,
    priority: inferPriority(icpScore, status),
    nextAction: recommendedNextStep,
    nextActionDate: today(),
    lastTouchAt: now(),
    updatedAt: now(),
    careNotes: { C: "", A: "", R: "", E: "" },
    askedQuestions: []
  };
}

function normalizeLead(lead: Lead): Lead {
  const status = String(lead.status) === "Em discovery" ? "Em conversa" : lead.status;
  return {
    ...lead,
    status,
    priority: lead.priority ?? "Media",
    productFocus: normalizeProductFocus(lead.productFocus, lead),
    nextAction: lead.nextAction ?? lead.recommendedNextStep,
    nextActionDate: lead.nextActionDate ?? today(),
    lastTouchAt: lead.lastTouchAt ?? now(),
    careNotes: lead.careNotes ?? { C: "", A: "", R: "", E: "" },
    askedQuestions: lead.askedQuestions ?? []
  };
}

const mockLeads: Lead[] = [
  createLeadFromExtraction({
    companyName: "Nexo Foods",
    domain: "nexofoods.com.br",
    segment: "Alimentos",
    employeeCount: 120,
    contactName: "Marina Costa",
    contactRole: "Lider de RH",
    email: "marina@nexofoods.com.br",
    phone: "(11) 99999-1010",
    leadSource: "Entrada pelo site",
    pipelineStage: "Discovery",
    owner: "SDR Qulture",
    createdAt: "2026-06-10",
    lastActivity: "2026-06-14",
    productInterest: "Avaliacao, Feedbacks e PDI",
    crmNotes: "Usa planilha para avaliacao anual. Dor de feedback e baixa adesao dos lideres. Orcamento em discussao para este trimestre. Lider de RH envolvida.",
    detectedPains: ["Dor de performance", "Interesse em feedback", "Processo manual"],
    detectedSignals: ["Dor de performance", "Interesse em feedback", "Processo manual", "Maturidade media", "Decisor envolvido", "Urgencia", "Orcamento mapeado"],
    confidenceByField: {} as HubspotExtraction["confidenceByField"]
  }, "Em conversa"),
  createLeadFromExtraction({
    companyName: "Bento Apps",
    domain: "bentoapps.io",
    segment: "SaaS",
    employeeCount: 48,
    contactName: "Rafael Lima",
    contactRole: "Fundador",
    email: "rafael@bentoapps.io",
    phone: "",
    leadSource: "Evento",
    pipelineStage: "Novo",
    owner: "SDR Qulture",
    createdAt: "2026-06-12",
    lastActivity: "2026-06-13",
    productInterest: "Feedbacks",
    crmNotes: "Feedback informal, sem metas claras, quer organizar lideranca, mas sem orcamento definido.",
    detectedPains: ["Interesse em feedback", "Maturidade baixa"],
    detectedSignals: ["Interesse em feedback", "Maturidade baixa", "Decisor envolvido", "Sem orcamento"],
    confidenceByField: {} as HubspotExtraction["confidenceByField"]
  }, "Nutrir")
];

export const useLeadStore = create<LeadStore>()(
  persist(
    (set, get) => ({
      leads: mockLeads,
      addLead: (extraction) => {
        const lead = createLeadFromExtraction(extraction);
        set({ leads: [lead, ...get().leads] });
        return lead;
      },
      updateLead: (id, patch) => set({ leads: get().leads.map((lead) => (lead.id === id ? { ...lead, ...patch, updatedAt: now(), lastTouchAt: now() } : lead)) }),
      deleteLead: (id) => set({ leads: get().leads.filter((lead) => lead.id !== id) }),
      updateCareNote: (id, step, note) =>
        set({
          leads: get().leads.map((lead) =>
            lead.id === id ? { ...lead, careNotes: { ...lead.careNotes, [step]: note }, updatedAt: now(), lastTouchAt: now() } : lead,
          ),
        }),
      toggleAskedQuestion: (id, question) =>
        set({
          leads: get().leads.map((lead) => {
            if (lead.id !== id) return normalizeLead(lead);
            const normalized = normalizeLead(lead);
            const alreadyAsked = normalized.askedQuestions.some((item) => item.id === question.id);
            return {
              ...normalized,
              askedQuestions: alreadyAsked
                ? normalized.askedQuestions.filter((item) => item.id !== question.id)
                : [...normalized.askedQuestions, { ...question, askedAt: now() }],
              updatedAt: now(),
              lastTouchAt: now()
            };
          }),
        }),
    }),
    {
      name: "care-copilot-leads",
      merge: (persisted, current) => {
        const state = persisted as Partial<LeadStore> | undefined;
        return {
          ...current,
          ...state,
          leads: (state?.leads ?? current.leads).map(normalizeLead)
        };
      }
    },
  ),
);
