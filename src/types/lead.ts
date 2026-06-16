export type ConfidenceLevel = "Alta" | "Media" | "Baixa";
export type IcpClassification = "Forte" | "Medio" | "Fraco";
export type MaturityLevel = "Baixa" | "Media" | "Alta";
export type LeadStatus = "Novo" | "Em conversa" | "Qualificado" | "Nutrir" | "Descartado";
export type CareStepId = "C" | "A" | "R" | "E";
export type LeadPriority = "Alta" | "Media" | "Baixa";
export type ProductFocus =
  | "Geral"
  | "Avaliacao de Desempenho"
  | "Feedbacks"
  | "1:1s"
  | "PDI"
  | "Objetivos e Metas"
  | "Mapa de Clima e Cultura"
  | "Assessment"
  | "Mapa de Sucessao"
  | "People Analytics"
  | "Elogios"
  | "LMS e LXP"
  | "Jornadas de Desenvolvimento"
  | "Sapiencia"
  | "Rede Social Corporativa"
  | "Educacao Corporativa"
  | "Consultoria";

export interface HubspotExtraction {
  companyName: string;
  domain: string;
  segment: string;
  employeeCount: number | "";
  contactName: string;
  contactRole: string;
  email: string;
  phone: string;
  leadSource: string;
  pipelineStage: string;
  owner: string;
  createdAt: string;
  lastActivity: string;
  productInterest: string;
  crmNotes: string;
  detectedPains: string[];
  detectedSignals: string[];
  confidenceByField: Record<keyof Omit<HubspotExtraction, "confidenceByField">, ConfidenceLevel>;
}

export interface CareNotes {
  C: string;
  A: string;
  R: string;
  E: string;
}

export interface AskedQuestion {
  id: string;
  step: CareStepId;
  text: string;
  productConnection?: string;
  askedAt: string;
}

export interface Lead extends HubspotExtraction {
  id: string;
  icpScore: number;
  icpClassification: IcpClassification;
  maturity: MaturityLevel;
  mainPain: string;
  recommendedNextStep: string;
  recommendedProducts: string[];
  productFocus: ProductFocus;
  status: LeadStatus;
  priority: LeadPriority;
  nextAction: string;
  nextActionDate: string;
  lastTouchAt: string;
  updatedAt: string;
  careNotes: CareNotes;
  askedQuestions: AskedQuestion[];
}

export type LeadDraft = Omit<HubspotExtraction, "confidenceByField"> & {
  confidenceByField?: Partial<HubspotExtraction["confidenceByField"]>;
};
